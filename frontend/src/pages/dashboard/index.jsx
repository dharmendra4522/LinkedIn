import { getAboutUser, getAllUsers } from "@/config/redux/action/authAction";
import { getAllPost, createPost } from "@/config/redux/action/postAction";
import UserLayout from "@/layout/UserLayout";
import DashboardLayout from "@/layout/DashboardLayout";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "./styles.module.css";
import { BASE_URL } from "@/config";
import { useState } from "react";

export default function Dashboard() {
  const router = useRouter();

  const dispatch = useDispatch();

  const authState = useSelector((state) => state.auth);
  const postState = useSelector((state) => state.posts);

  useEffect(() => {
    if (authState.isTokenThere) {
      dispatch(getAllPost());
      dispatch(getAboutUser({ token: localStorage.getItem("token") }));
    }
    if (!authState.all_profiles_fetched) {
      dispatch(getAllUsers());
    }
  }, [authState.isTokenThere]);


  const [postContent, setPostContent] = useState("");
  const [fileContent, setFileContent] = useState();

  const handleUpload = async() =>{
    if (postContent.trim()) {
      await dispatch(createPost({file: fileContent, body: postContent}));
      setPostContent("");
      setFileContent(null);
    }
  }

  if (authState.user) {
    return (
      <UserLayout>
        <DashboardLayout>
          <div className={styles.scrollComponent}>
            <div className={styles.createPostContainer}>
              <img className={styles.userProfile}
                
                src={
                  authState.user?.userId?.profilePicture
                    ? `${BASE_URL}/${authState.user.userId.profilePicture}`
                    : "/default-avatar.png"
                }
                alt="Profile"
                onError={(e) => {
                  e.target.src = "/default-avatar.png";
                }}
              />
                 <textarea onChange={(e) => setPostContent(e.target.value)} value={postContent}
                 placeholder="What's on your mind?"
                 name="postContent" 
                 id="postContent"
               ></textarea>
                             <label htmlFor="fileUpload">
                 <div className={styles.Fab}>
                   <svg 
                     xmlns="http://www.w3.org/2000/svg" 
                     fill="none" 
                     viewBox="0 0 24 24" 
                     strokeWidth="1.5" 
                     stroke="currentColor"
                   >
                     <path 
                       strokeLinecap="round" 
                       strokeLinejoin="round" 
                       d="M12 4.5v15m7.5-7.5h-15" 
                     />
                   </svg>
                 </div>
               </label>
                <input onChange={(e) => setFileContent(e.target.files[0])} type="file" hidden id="fileUpload" />
                
                {postContent.length > 0 &&
                  <div 
                    onClick={handleUpload} 
                    className={styles.uploadButton}
                    style={{ cursor: postState.isLoading ? 'not-allowed' : 'pointer' }}
                  >
                    {postState.isLoading ? 'Posting...' : 'Post'}
                  </div>
                }



            </div>
          </div>
        </DashboardLayout>
      </UserLayout>
    );
  } else {
    return (
      <UserLayout>
        <DashboardLayout>
          <h2>Loading....</h2>
        </DashboardLayout>
      </UserLayout>
    );
  }
}
