import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import postRoutes from "./routes/posts.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config();

const app = express();


app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON bodies
app.use(postRoutes); // Use post routes
app.use(userRoutes); // Use user routes
app.use(express.static("uploads"))



const start = async() => {

    const connectDB = await mongoose.connect("mongodb+srv://dharmendravishwakarma0711:linkedin@linkedin.uvn3xdp.mongodb.net/?retryWrites=true&w=majority&appName=LinkedIn");

    app.listen(9000, () => { 
        console.log("Server is running on port 9000");
    });
}

start();