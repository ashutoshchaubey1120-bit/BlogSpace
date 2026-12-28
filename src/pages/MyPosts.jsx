import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Container, Button } from "../components";
import { fetchMyPosts, removePost } from "../store/postsSlice";
import appwriteService from "../appwrite/config";
import { formatDate } from "../utils/formatters";

function MyPosts() {
  const dispatch = useDispatch();

  const userData = useSelector((state) => state.auth.userData);
  const posts = useSelector((state) => state.posts.myPosts);
  const myPostsUserId = useSelector((state) => state.posts.myPostsUserId);
  const loading = useSelector((state) => state.posts.loading.mine);
  const error = useSelector((state) => state.posts.error.mine);

  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (userData?.$id && myPostsUserId !== userData.$id) {
      dispatch(fetchMyPosts(userData.$id));
    }
  }, [dispatch, userData?.$id, myPostsUserId]);

  const publishedCount = posts.filter((p) => p.status === "active").length;
  const draftCount = posts.filter((p) => p.status !== "active").length;

  const filteredPosts = posts.filter((post) => {
    if (filter === "published") return post.status === "active";
    if (filter === "drafts") return post.status !== "active";
    return true;
  });

  const handleDelete = async (post) => {
    if (deletingId) return;

    setDeletingId(post.$id);
    setDeleteError("");

    try {
      const deleted = await appwriteService.deletePost(post.$id);
      if (deleted) {
        if (post.featuredImage) {
          try {
            await appwriteService.deleteFile(post.featuredImage);
          } catch (err) {
            console.error("Image deletion failed:", err);
          }
        }
        dispatch(removePost(post.$id));
        setConfirmDeleteId(null);
      }
    } catch (err) {
      console.error("Post deletion failed:", err);
      setDeleteError(err?.message || "Failed to delete post. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full py-10 sm:py-14">
      <Container>
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#E5E5E5]">
          <div>
            <h1 className="text-3xl font-extrabold text-[#171717]">My Posts</h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#737373]">
              Manage your published articles and drafts in one place.
            </p>
          </div>

          <Link to="/add-post">
            <Button className="w-full sm:w-auto">+ New Post</Button>
          </Link>
        </div>

        {/* Summary Stats */}
        {!loading && !error && (
          <div className="grid grid-cols-3 gap-3 sm:gap-5 my-8">
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-4 sm:p-5">
              <p className="text-xs font-medium text-[#737373]">Total Posts</p>
              <p className="mt-1 text-2xl font-bold text-[#171717]">
                {posts.length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-4 sm:p-5">
              <p className="text-xs font-medium text-[#737373]">Published</p>
              <p className="mt-1 text-2xl font-bold text-[#16A34A]">
                {publishedCount}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-4 sm:p-5">
              <p className="text-xs font-medium text-[#737373]">Drafts</p>
              <p className="mt-1 text-2xl font-bold text-[#171717]">
                {draftCount}
              </p>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        {!loading && !error && posts.length > 0 && (
          <div className="flex items-center gap-2 mb-6">
            {[
              { key: "all", label: `All (${posts.length})` },
              { key: "published", label: `Published (${publishedCount})` },
              { key: "drafts", label: `Drafts (${draftCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  filter === tab.key
                    ? "bg-[#171717] text-white"
                    : "bg-white text-[#737373] border border-[#E5E5E5] hover:text-[#171717]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {deleteError && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-[#DC2626]/5 border border-[#DC2626]/20 px-4 py-3 text-sm text-[#DC2626]"
          >
            {deleteError}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white rounded-xl border border-[#E5E5E5] p-4 flex items-center gap-4 animate-pulse"
              >
                <div className="h-16 w-24 rounded-lg bg-[#E5E5E5]/60 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 bg-[#E5E5E5]/80 rounded" />
                  <div className="h-3 w-1/4 bg-[#E5E5E5]/60 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-12 text-center max-w-lg mx-auto">
            <p className="text-base font-semibold text-[#DC2626] mb-2">
              Unable to load your posts
            </p>
            <p className="text-sm text-[#737373] mb-6">{error}</p>
            <Button onClick={() => dispatch(fetchMyPosts(userData.$id))}>
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && posts.length === 0 && myPostsUserId === userData?.$id && (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-10 sm:p-14 text-center max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-[#171717] mb-2">
              You haven&apos;t created any posts yet
            </h2>
            <p className="text-sm text-[#737373] mb-6">
              Start drafting your first story or technical article.
            </p>
            <Link to="/add-post">
              <Button>Create Your First Post</Button>
            </Link>
          </div>
        )}

        {/* Filtered Empty State */}
        {!loading && !error && posts.length > 0 && filteredPosts.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-center">
            <p className="text-sm text-[#737373]">
              No {filter === "published" ? "published" : "draft"} posts found.
            </p>
          </div>
        )}

        {/* Posts Management List */}
        {!loading && !error && filteredPosts.length > 0 && (
          <div className="space-y-3">
            {filteredPosts.map((post) => {
              const isPublished = post.status === "active";
              const isDeleting = deletingId === post.$id;
              const isConfirmingDelete = confirmDeleteId === post.$id;

              return (
                <div
                  key={post.$id}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#D4D4D4] transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <Link
                      to={`/post/${post.slug}`}
                      className="h-16 w-24 rounded-lg overflow-hidden bg-[#F4F4F1] shrink-0 border border-[#E5E5E5]"
                    >
                      {post.featuredImage ? (
                        <img
                          src={appwriteService.getFileView(post.featuredImage)}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#737373]/50">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            isPublished
                              ? "bg-[#16A34A]/10 text-[#16A34A]"
                              : "bg-[#171717]/8 text-[#737373]"
                          }`}
                        >
                          {isPublished ? "Published" : "Draft"}
                        </span>

                        {post.$createdAt && (
                          <span className="text-xs text-[#737373]">
                            {formatDate(post.$createdAt)}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/post/${post.slug}`}
                        className="block text-base font-bold text-[#171717] hover:text-[#635BFF] transition-colors truncate"
                      >
                        {post.title}
                      </Link>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E5E5]">
                    <Link
                      to={`/post/${post.slug}`}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-[#737373] bg-[#FAFAF8] border border-[#E5E5E5] hover:text-[#171717] hover:bg-white transition-colors"
                    >
                      View
                    </Link>

                    <Link
                      to={`/edit-post/${post.$id}`}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-[#635BFF] bg-[#635BFF]/10 hover:bg-[#635BFF]/15 transition-colors"
                    >
                      Edit
                    </Link>

                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(post)}
                          className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isDeleting ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-[#737373] bg-[#FAFAF8] border border-[#E5E5E5] hover:text-[#171717] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(deletingId)}
                        onClick={() => {
                          setDeleteError("");
                          setConfirmDeleteId(post.$id);
                        }}
                        className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-[#DC2626] bg-[#DC2626]/10 hover:bg-[#DC2626]/15 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

export default MyPosts;
