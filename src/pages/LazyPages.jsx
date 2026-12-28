import { lazy } from "react";

export const AddPost = lazy(() => import("./AddPost.jsx"));
export const EditPosts = lazy(() => import("./EditPosts.jsx"));
export const AllPosts = lazy(() => import("./AllPosts.jsx"));
export const Post = lazy(() => import("./Post.jsx"));