
import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import { Provider } from "react-redux";
import store from "./store/store.js";

import {
  RouterProvider,
  createBrowserRouter,
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import Signup from "./pages/Signup.jsx";
import MyPosts from "./pages/MyPosts.jsx";

import { AuthLayout, Login } from "./components/index.js";
import ErrorPage from "./pages/ErrorPage.jsx";
import PageLoader from "./components/PageLoader.jsx";

import {
  AddPost,
  EditPosts,
  AllPosts,
  Post,
} from "./pages/LazyPages.jsx";

function withSuspense(element) {
  return (
    <Suspense fallback={<PageLoader />}>
      {element}
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "login",
        element: (
          <AuthLayout authentication={false}>
            <Login />
          </AuthLayout>
        ),
      },
      {
        path: "signup",
        element: (
          <AuthLayout authentication={false}>
            <Signup />
          </AuthLayout>
        ),
      },
      {
        path: "all-posts",
        element: (
          <AuthLayout authentication>
            {withSuspense(<AllPosts />)}
          </AuthLayout>
        ),
      },
      {
        path: "my-posts",
        element: (
          <AuthLayout authentication>
            <MyPosts />
          </AuthLayout>
        ),
      },
      {
        path: "add-post",
        element: (
          <AuthLayout authentication>
            {withSuspense(<AddPost />)}
          </AuthLayout>
        ),
      },
      {
        path: "edit-post/:postId",
        element: (
          <AuthLayout authentication>
            {withSuspense(<EditPosts />)}
          </AuthLayout>
        ),
      },
      {
        path: "post/:slug",
        element: withSuspense(<Post />),
      },
      {
        path: "*",
        element: <ErrorPage />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);
