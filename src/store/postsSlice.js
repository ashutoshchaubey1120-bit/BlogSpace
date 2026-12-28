
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { Query } from "appwrite";
import appwriteService from "../appwrite/config";

// Fetch all active posts
export const fetchAllPosts = createAsyncThunk(
    "posts/fetchAllPosts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await appwriteService.getPosts();
            return response.documents;
        } catch (error) {
            return rejectWithValue(
                error.message || "Failed to fetch posts."
            );
        }
    }
);

// Fetch posts belonging to a specific user
export const fetchMyPosts = createAsyncThunk(
    "posts/fetchMyPosts",
    async (userId, { rejectWithValue }) => {
        try {
            const response = await appwriteService.getPosts([
                Query.equal("userId", userId),
                Query.orderDesc("$createdAt"),
                Query.limit(100),
            ]);

            return response.documents;
        } catch (error) {
            return rejectWithValue(
                error.message || "Failed to fetch your posts."
            );
        }
    }
);

const initialState = {
    posts: [],
    myPosts: [],
    myPostsUserId: null,

    loading: {
        all: false,
        mine: false,
    },

    error: {
        all: null,
        mine: null,
    },

    fetched: {
        all: false,
        mine: false,
    },
};

const postsSlice = createSlice({
    name: "posts",
    initialState,

    reducers: {
        addPost: (state, action) => {
            const post = action.payload;

            state.myPosts.unshift(post);

            if (post.status === "active") {
                state.posts.unshift(post);
            }
        },

        updatePost: (state, action) => {
            const updatedPost = action.payload;

            const myIndex = state.myPosts.findIndex(
                (post) => post.$id === updatedPost.$id
            );

            if (myIndex !== -1) {
                state.myPosts[myIndex] = updatedPost;
            }

            const publicIndex = state.posts.findIndex(
                (post) => post.$id === updatedPost.$id
            );

            if (updatedPost.status === "active") {
                if (publicIndex !== -1) {
                    state.posts[publicIndex] = updatedPost;
                } else {
                    state.posts.unshift(updatedPost);
                }
            } else if (publicIndex !== -1) {
                state.posts.splice(publicIndex, 1);
            }
        },

        removePost: (state, action) => {
            const postId = action.payload;

            state.myPosts = state.myPosts.filter(
                (post) => post.$id !== postId
            );

            state.posts = state.posts.filter(
                (post) => post.$id !== postId
            );
        },

        clearMyPosts: (state) => {
            state.myPosts = [];
            state.myPostsUserId = null;
            state.fetched.mine = false;
            state.loading.mine = false;
            state.error.mine = null;
        },
    },

    extraReducers: (builder) => {
        builder

            // Fetch all posts
            .addCase(fetchAllPosts.pending, (state) => {
                state.loading.all = true;
                state.error.all = null;
            })

            .addCase(fetchAllPosts.fulfilled, (state, action) => {
                state.loading.all = false;
                state.posts = action.payload;
                state.fetched.all = true;
            })

            .addCase(fetchAllPosts.rejected, (state, action) => {
                state.loading.all = false;
                state.error.all =
                    action.payload || "Failed to fetch posts.";
            })

            // Fetch my posts
            .addCase(fetchMyPosts.pending, (state) => {
                state.loading.mine = true;
                state.error.mine = null;
            })

            .addCase(fetchMyPosts.fulfilled, (state, action) => {
                state.loading.mine = false;
                state.myPosts = action.payload;
                state.myPostsUserId = action.meta.arg;
                state.fetched.mine = true;
            })

            .addCase(fetchMyPosts.rejected, (state, action) => {
                state.loading.mine = false;
                state.error.mine =
                    action.payload || "Failed to fetch your posts.";
            });
    },
});

export const {
    addPost,
    updatePost,
    removePost,
    clearMyPosts,
} = postsSlice.actions;

export default postsSlice.reducer;
