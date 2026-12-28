import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import appwriteService from "../appwrite/config";
import { Button, Container } from "../components";
import parse from "html-react-parser";
import { useDispatch, useSelector } from "react-redux";
import DOMPurify from "dompurify";
import { removePost } from "../store/postsSlice";
import { formatDate } from "../utils/formatters";

function estimateReadingTime(html) {
  if (!html || typeof html !== "string") return "1 min read";
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export default function Post() {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [retry, setRetry] = useState(0);

  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const userData = useSelector((state) => state.auth.userData);

  const isAuthor = post && userData ? post.userId === userData.$id : false;
  const canViewPost = post
    ? post.status === "active" || isAuthor
    : false;

  useEffect(() => {
    if (post && post.status !== "active" && post.userId !== userData?.$id) {
      navigate("/", { replace: true });
    }
  }, [post, userData?.$id, navigate]);

  useEffect(() => {
    let active = true;

    const fetchPost = async () => {
      setLoading(true);
      setError("");

      if (!slug) {
        navigate("/");
        return;
      }

      try {
        const postData = await appwriteService.getPostBySlug(slug);

        if (!active) return;

        if (postData) {
          if (
            postData.status !== "active" &&
            postData.userId !== userData?.$id
          ) {
            setPost(null);
            navigate("/", { replace: true });
            return;
          }

          setPost(postData);
        } else {
          navigate("/");
        }
      } catch (err) {
        console.error("Error fetching post:", err);

        if (active) {
          setError(err?.message || "Failed to load post. Please try again.");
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
  }, [slug, navigate, retry, userData?.$id]);

  const deletePost = async () => {
    if (deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const status = await appwriteService.deletePost(post.$id);

      if (status) {
        if (post.featuredImage) {
          try {
            await appwriteService.deleteFile(post.featuredImage);
          } catch (err) {
            console.error("Image deletion failed:", err);
          }
        }

        dispatch(removePost(post.$id));
        setConfirmDelete(false);
        navigate("/");
      }
    } catch (err) {
      console.error("Post deletion failed:", err);
      setDeleteError(
        err?.message || "Failed to delete post. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
            <div className="h-4 w-28 bg-[#E5E5E5] rounded" />
            <div className="h-10 w-3/4 bg-[#E5E5E5] rounded" />
            <div className="aspect-video w-full bg-[#E5E5E5]/70 rounded-2xl" />
            <div className="space-y-3 pt-4">
              <div className="h-4 w-full bg-[#E5E5E5]/70 rounded" />
              <div className="h-4 w-5/6 bg-[#E5E5E5]/70 rounded" />
              <div className="h-4 w-2/3 bg-[#E5E5E5]/70 rounded" />
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full py-16 px-4">
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-10 text-center max-w-md mx-auto">
          <p className="text-base font-semibold text-[#DC2626] mb-2">
            Unable to load article
          </p>
          <p className="text-sm text-[#737373] mb-6">{error}</p>
          <Button onClick={() => setRetry((prev) => prev + 1)}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return canViewPost ? (
    <article className="py-10 sm:py-16">
      <Container>
        <div className="max-w-3xl mx-auto">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737373] hover:text-[#171717] transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back to stories
            </Link>

            {isAuthor && (
              <div className="flex items-center gap-2.5">
                <Link to={`/edit-post/${post.$id}`}>
                  <Button
                    bgColor="bg-white border border-[#E5E5E5] hover:border-[#D4D4D4]"
                    textColor="text-[#171717]"
                    className="px-3.5 py-1.5 text-xs"
                  >
                    Edit Post
                  </Button>
                </Link>

                {confirmDelete ? (
                  <>
                    <Button
                      bgColor="bg-[#DC2626]"
                      className="px-3.5 py-1.5 text-xs"
                      onClick={deletePost}
                      disabled={deleting}
                    >
                      {deleting ? "Deleting..." : "Confirm Delete"}
                    </Button>
                    <Button
                      bgColor="bg-white border border-[#E5E5E5] hover:border-[#D4D4D4]"
                      textColor="text-[#171717]"
                      className="px-3.5 py-1.5 text-xs"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    bgColor="bg-[#DC2626]"
                    className="px-3.5 py-1.5 text-xs"
                    onClick={() => {
                      setDeleteError("");
                      setConfirmDelete(true);
                    }}
                    disabled={deleting}
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          </div>

          {deleteError && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-[#DC2626]/5 border border-[#DC2626]/20 px-4 py-3 text-sm text-[#DC2626]"
            >
              {deleteError}
            </div>
          )}

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#737373] mb-4">
              {post.status !== "active" && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#171717]/8 text-[#171717]">
                  Draft
                </span>
              )}
              {post.$createdAt && (
                <time dateTime={post.$createdAt}>
                  {formatDate(post.$createdAt, "long")}
                </time>
              )}
              <span aria-hidden="true">&middot;</span>
              <span>{estimateReadingTime(post.content)}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#171717] tracking-tight leading-[1.15]">
              {post.title}
            </h1>
          </header>

          {/* Featured Image */}
          {post.featuredImage && (
            <figure className="mb-10 rounded-2xl overflow-hidden border border-[#E5E5E5] bg-white shadow-xs">
              <img
                src={appwriteService.getFileView(post.featuredImage)}
                alt={post.title}
                className="w-full max-h-130 object-cover"
              />
            </figure>
          )}

          {/* Article Body */}
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs">
            <div className="browser-css">
              {parse(DOMPurify.sanitize(post.content))}
            </div>
          </div>
        </div>
      </Container>
    </article>
  ) : null;
}
