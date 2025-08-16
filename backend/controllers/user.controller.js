import User from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import PDFDocument from 'pdfkit';
import fs from "fs";
import doc from "pdfkit";
import { log } from "console";


const convertUserDataTOPDF = async (userData) => {
    const doc = new PDFDocument();

    const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf";
    const stream = fs.createWriteStream("uploads/" + outputPath);

    doc.pipe(stream);

    doc.image(`uploads/${userData.userId.profilePicture}`, { align: "center", width: 100 })
    doc.fontSize(14).text(`Name: ${userData.userId.name}`);
    doc.fontSize(14).text(`Username: ${userData.userId.username}`);
    doc.fontSize(14).text(`Email: ${userData.userId.email}`);
    doc.fontSize(14).text(`Bio: ${userData.bio}`);
    doc.fontSize(14).text(`Current Position: ${userData.currentPost}`);

    doc.fontSize(14).text("Past Work: ")
    userData.pastWork.forEach((work, idex) => {
        doc.fontSize(14).text(`Company Name: ${work.company}`);
        doc.fontSize(14).text(`Position: ${work.position}`);
        doc.fontSize(14).text(`Years: ${work.years}`);

    })
    doc.end()

    return outputPath;
}





// Register functionality
export const register = async (req, res) => {
    try {
        const { name, email, password, username } = req.body;

        if (!name || !email || !password || !username) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({
            email

        });
        if (user) return res.status(400).json({ message: "User already exists with this email" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            username
        });

        await newUser.save();

        const profile = new Profile({ userId: newUser._id });

        await profile.save();


        return res.json({ message: "User registered successfully" });

    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}


//Login functionality
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

        const user = await User.findOne({
            email
        });

        if (!user) return res.status(404).json({ message: "User does not exist" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = crypto.randomBytes(32).toString("hex");

        await User.updateOne({ _id: user._id }, { token });

        return res.json({ token:token });




    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}

// Upload profile picture functionality

export const uploadProfilePicture = async (req, res) => {
    const { token } = req.body;
    try {
        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        user.profilePicture = req.file.filename;

        await user.save();

        return res.json({ message: "Profile picture uploaded successfully" });


    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

// Update user profile functionality
export const updateUserProfile = async (req, res) => {
    try {
        const { token, ...newUserData } = req.body;

        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const { username, email } = newUserData;

        const existingUser = await User.findOne({ $or: [{ username }, { email }] });

        if (existingUser) {
            if (existingUser || String(existingUser._id) !== String(user._id)) {
                return res.status(400).json({ message: "User alredy exists" })

            }
        }

        Object.assign(user, newUserData);

        await user.save();

        return res.json({ message: "User profile updated successfully" });

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}


// Get user and profile functionality
export const getUserAndProfile = async (req, res) => {
    try {
        const { token } = req.query;
        
        console.log(`Token: ${token}`);
        

        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        console.log(user);

        const userProfile = await Profile.findOne({ userId: user._id })
            .populate('userId', 'name email username profilePicture');



        return res.json({ "profile": userProfile });


    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}


//Update profile data
export const updateProfileData = async (req, res) => {
    try {
        const { token, ...newProfileData } = req.body;
        const userProfile = await User.findOne({ token: token });


        if (!userProfile) {
            return res.status(404).json({ message: "User not found" })
        }

        const profile_to_update = await Profile.findOne({ userId: userProfile._id })

        Object.assign(profile_to_update, newProfileData);

        await profile_to_update.save();

        return res.json({ message: "Profile Updated" })


    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}


//Get all user profile

export const getAllUserProfile = async (req, res) => {
    try {
        const profiles = await Profile.find({ userId: { $exists: true, $ne: null } })
            .populate('userId', 'name username email profilePicture')
            .then(profiles => profiles.filter(profile => profile.userId && profile.userId.name));
        return res.json({ profiles })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}


//download profile

export const downloadProfile = async (req, res) => {
    const user_id = req.query.id;

    const userProfile = await Profile.findOne({ userId: user_id })
        .populate('userId', 'name username email profilePicture');


    let outputPath = await convertUserDataTOPDF(userProfile);
    return res.json({ "message": outputPath });
}


//Send connection request

export const sendConnectionRequest = async (req, res) => {
    const { token, connectionId } = req.body;

    try {

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connectionUser = await User.findOne({ _id: connectionId });

        if (!connectionUser) {
            return res.status(404).json({ message: "Connection User not found" });
        }

        const existingRequest = await sendConnectionRequest.findOne(
            {
                userId: user._id,
                connectionId: connectionUser._id
            }
        )

        if (existingRequest) {
            return res.json(400).json({ message: "Request already sent" });
        }

        const request = new sendConnectionRequest({
            UserId: user._id,
            connectionId: connectionUser._id
        })

        await request.save();

        return res.json({ message: "Request Sent" });

    } catch (error) {
        return res.json(500).json({ message: err.message });
    }
}



//get connection request

export const getMyConnectionsRequests = async (req, res) => {
    const { token } = req.body;

    try {

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User is not found" })
        }

        const connections = await sendConnectionRequest.find({ userId: user._id })
            .populate('connectonId', 'name username email profilePicture');

        return res.json({ connections })


    } catch (error) {
        return res.json(500).json({ message: err.message });
    }
}

export const whatAreMyConnections = async (req, res) => {
    const { token } = req.body;

    try {

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User is not found" })
        }

        const connections = await ConnectionRequest.find({ connectionId: user._id })
            .populate('userId', 'name username email profilePicture');

        return res.json(connections);


    } catch (error) {
        return res.json(500).json({ message: err.message });
    }
}

export const acceptConnectionRequest = async (req, res) => {
    const { token, connectionId } = req.body;

    try {
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connection = await ConnectionRequest.findOne({ _id: requestId });

        if (!connection) {
            return res.status(404).json({ message: "Connection not found" });
        }

        if (action_type === "accept") {
            connection.status_accepted = true;
        } else {
            connection.status_accepted = false;
        }

        await connection.save();

        return res.json({ message: " request updated" });

    } catch (error) {
        return res.status(500).json({ message: err.message });
    }
}

//Comments
export const commentPost = async (req, res) => {
    const { token, post_id, commentBody } = req.body;

    try {
        const user = await User.findOne({ token: token }).select("_id");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const post = await Post.findOne({
            _id: post_id
        });

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        const comment = new Comment({
            userId: user._id,
            postId: post_id,
            comment: commentBody
        });

        await comment.save();

        return res.status(200).json({ message: "Comment Added" })

    } catch (error) {
        return res.status(500).json({ message: err.message });
    }
}

export const get_comment_by_post = async (req, res) => {
    const { post_id } = req.body;

    try {
        const post = await Post.findOne({ _id: post_id });

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        return res.json({ comments: post_comments })
    } catch (error) {
        return res.status(500).json({ message: err.message });
    }
}


export const delete_comment_of_user = async (req, res) => {
    const { token, comment_id } = req.body;

    try {


        const user = await User
            .findOne({ token: token })
            .select("_id");

        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        const comment = await Comment.findOne({ "_id": comment_id })

        if (comment.userId.toString() !== user.id.toString()) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        await Comment.deleteOne({ "_id": comment_id });

        return res.json({ message: "Comment Deleted" });


    } catch (error) {

        return res.status(500).json({ message: err.message });
    }
}

export const increment_likes = async (req, res) => {

    const { post_id } = req.body;

    try {

        const post = await Post.findOne({ _id: post_id });

        if (!post) {
            return res.status(404).json({ message: "Post not found" })
        }

        post.likes = post.likes + 1;

        await post.save();

        return res.json({message: "Likes Increment" })

    } catch (error) {
        return res.status(500).json({ message: err.message });
    }
}