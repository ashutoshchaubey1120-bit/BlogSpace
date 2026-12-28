import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Container, PostForm, Button } from "../components";
import appwriteService from "../appwrite/config";
import { Link, useParams } from "react-router-dom";

function EditPost() {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);
  const [retry, setRetry] = useState(0);

  const { postId } = useParams();

  const userData = useSelector((state) => state.auth.userData);

  useEffect(() => {
    let active = true;

    const fetchPost = async () => {
      setLoading(true);
      setErrorState(null);
      setPost(null);

      try {
        if (!postId) {
          if (active) {
            setErrorState({
              type: "not_found",
              message: "The post you are trying to edit could not be found.",
            });
          }
          return;
        }

        if (!userData?.$id) {
          if (active) {
            setErrorState({
              type: "unauthorized",
              message: "You must be signed in to edit this post.",
            });
          }
          return;
        }

        const postData = await appwriteService.getPost(postId);

        if (!active) return;

        if (!postData) {
          setErrorState({
            type: "not_found",
            message: "The post you are trying to edit could not be found.",
          });
          return;
        }

        if (postData.userId !== userData.$id) {
          setErrorState({
            type: "unauthorized",
            message: "You do not have permission to edit this post.",
          });
          return;
        }

        setPost(postData);
      } catch (err) {
        console.error("Error fetching post:", err);

        if (!active) return;

        if (err?.code === 404) {
          setErrorState({
            type: "not_found",
            message: "The post you are trying to edit could not be found.",
          });
        } else if (err?.code === 401 || err?.code === 403) {
          setErrorState({
            type: "unauthorized",
            message: "You do not have permission to edit this post.",
          });
        } else {
          setErrorState({
            type: "load_error",
            message: err?.message || "Failed to load post. Please try again.",
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      active = false;
    };
  }, [postId, userData, retry]);

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center text-center px-4">
        <div className="h-7 w-7 rounded-full border-2 border-[#E5E5E5] border-t-[#635BFF] animate-spin mb-3" />
        <p className="text-sm font-medium text-[#737373]">Loading post...</p>
      </div>
    );
  }

  if (errorState) {
    const isNotFound = errorState.type === "not_found";
    const isUnauthorized = errorState.type === "unauthorized";

    return (
      <div className="w-full py-16 px-4">
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-10 text-center max-w-md mx-auto">
          <p className="text-base font-semibold text-[#DC2626] mb-2">
            {isNotFound
              ? "Post not found"
              : isUnauthorized
                ? "Not authorized"
                : "Unable to load post"}
          </p>
          <p className="text-sm text-[#737373] mb-6">{errorState.message}</p>
          {isNotFound || isUnauthorized ? (
            <Link to="/">
              <Button>Back to Home</Button>
            </Link>
          ) : (
            <Button onClick={() => setRetry((prev) => prev + 1)}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return post ? (
    <div className="py-10 sm:py-14">
      <Container>
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold text-[#171717]">
              Edit Story
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#737373]">
              Refine your content and update publishing settings.
            </p>
          </div>
          <Link
            to={`/post/${post.slug}`}
            className="text-sm font-medium text-[#737373] hover:text-[#171717] transition-colors"
          >
            &larr; View article
          </Link>
        </div>
        <PostForm post={post} />
      </Container>
    </div>
  ) : null;
}

export default EditPost;
