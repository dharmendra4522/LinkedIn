import { createSlice } from "@reduxjs/toolkit";
import { reset } from "../authReducer";
import { getAllPost, createPost } from "../../action/postAction";




const initialState = {
    posts: [],
    isError: false,
    postFetched: false,
    isLoading: false,
    message: "",
    Comments: [],
    postId: "",
}

const postslice = createSlice({
    name: "post",
    initialState,
    reducers: {
        reset: () => {
            state.postId = ""
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllPost.pending, (state) => {
                state.isLoading = true
                state.message = "Fetching all the posts..."
            })
            .addCase(getAllPost.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.postFetched = true;
                state.posts = action.payload
            })
            .addCase(getAllPost.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload
            })
            .addCase(createPost.pending, (state) => {
                state.isLoading = true;
                state.message = "Creating post..."
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isError = false;
                state.message = action.payload;
                // Optionally refresh posts after creating
            })
            .addCase(createPost.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            
    }
})


export default postslice.reducer