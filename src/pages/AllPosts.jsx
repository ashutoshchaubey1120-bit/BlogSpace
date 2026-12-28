import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Container, PostCard, Button } from "../components";
import { fetchAllPosts } from "../store/postsSlice";

function AllPosts() {
  const dispatch = useDispatch();

  const posts = useSelector((state) => state.posts.posts);
  const loading = useSelector((state) => state.posts.loading.all);
  const error = useSelector((state) => state.posts.error.all);
  const fetched = useSelector((state) => state.posts.fetched.all);

  useEffect(() => {
    if (!fetched) {
      dispatch(fetchAllPosts());
    }
  }, [dispatch, fetched]);

  return (
    <div className="w-full py-10 sm:py-14">
      <Container>
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-8 border-b border-[#E5E5E5]">
          <div>
            <h1 className="text-3xl font-extrabold text-[#171717]">
              All Stories
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#737373]">
              Explore published articles from writers across BlogSpace.
            </p>
          </div>

          {!loading && !error && (
            <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-xs font-medium text-[#737373]">
              {posts.length} {posts.length === 1 ? "article" : "articles"}
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-[#E5E5E5]/60" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#E5E5E5]/70 rounded" />
                  <div className="h-5 w-4/5 bg-[#E5E5E5]/80 rounded" />
                  <div className="h-4 w-full bg-[#E5E5E5]/60 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-12 text-center max-w-lg mx-auto">
            <p className="text-base font-semibold text-[#DC2626] mb-2">
              Failed to load posts
            </p>
            <p className="text-sm text-[#737373] mb-6">{error}</p>
            <Button onClick={() => dispatch(fetchAllPosts())}>
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && posts.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-10 sm:p-14 text-center max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-[#171717] mb-2">
              No posts available
            </h2>
            <p className="text-sm text-[#737373] mb-6">
              There are no published articles yet. Start writing to share your
              first story.
            </p>
            <Link to="/add-post">
              <Button>Write a Post</Button>
            </Link>
          </div>
        )}

        {/* Posts Grid */}
        {!loading && !error && posts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post.$id} {...post} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

export default AllPosts;
