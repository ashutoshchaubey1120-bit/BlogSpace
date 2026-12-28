import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Container, PostCard, Button } from "../components";
import { fetchAllPosts } from "../store/postsSlice";
import appwriteService from "../appwrite/config";
import { formatDate, stripHtml } from "../utils/formatters";

function Home() {
  const dispatch = useDispatch();

  const authStatus = useSelector((state) => state.auth.status);
  const posts = useSelector((state) => state.posts.posts);
  const loading = useSelector((state) => state.posts.loading.all);
  const error = useSelector((state) => state.posts.error.all);
  const fetched = useSelector((state) => state.posts.fetched.all);

  useEffect(() => {
    if (!fetched) {
      dispatch(fetchAllPosts());
    }
  }, [dispatch, fetched]);

  const featuredPost = posts[0];
  const remainingPosts = posts.slice(1);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E5E5E5]">
        <Container className="py-14 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#635BFF]/10 text-[#635BFF] text-xs font-semibold tracking-wide uppercase mb-5">
              Editorial Publishing Platform
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight leading-[1.12]">
              Stories, ideas, and perspectives worth reading.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#737373] leading-relaxed max-w-2xl">
              Discover thoughtful writing across technology, design, and
              everyday craft—or publish your own stories in a calm,
              distraction-free editor.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {authStatus ? (
                <>
                  <Link to="/add-post">
                    <Button className="px-5 py-2.5">Start Writing</Button>
                  </Link>
                  <Link
                    to="/all-posts"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-medium text-[#171717] bg-[#FAFAF8] border border-[#E5E5E5] hover:border-[#D4D4D4] hover:bg-white transition-all"
                  >
                    Browse All Posts
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/signup">
                    <Button className="px-5 py-2.5">Get Started</Button>
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-medium text-[#171717] bg-[#FAFAF8] border border-[#E5E5E5] hover:border-[#D4D4D4] hover:bg-white transition-all"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Posts Section */}
      <section className="py-12 sm:py-16">
        <Container>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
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
          ) : error ? (
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-12 text-center max-w-lg mx-auto">
              <p className="text-base font-semibold text-[#DC2626] mb-2">
                Unable to load stories
              </p>
              <p className="text-sm text-[#737373] mb-6">{error}</p>
              <Button onClick={() => dispatch(fetchAllPosts())}>
                Try Again
              </Button>
            </div>
          ) : posts.length === 0 && fetched ? (
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-10 sm:p-14 text-center max-w-lg mx-auto">
              <h2 className="text-xl font-bold text-[#171717] mb-2">
                No stories published yet
              </h2>
              <p className="text-sm text-[#737373] mb-6">
                Be the first to share an article on BlogSpace.
              </p>
              <Link to={authStatus ? "/add-post" : "/signup"}>
                <Button>
                  {authStatus ? "Write the First Post" : "Create an Account"}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Story */}
              {featuredPost && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                      Featured Story
                    </h2>
                  </div>

                  <Link
                    to={`/post/${featuredPost.slug}`}
                    className="group grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-xs hover:shadow-md hover:border-[#D4D4D4] transition-all duration-200"
                  >
                    <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] overflow-hidden bg-[#F4F4F1]">
                      {featuredPost.featuredImage ? (
                        <img
                          src={appwriteService.getFileView(
                            featuredPost.featuredImage
                          )}
                          alt={featuredPost.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#737373]/50">
                          <svg
                            width="40"
                            height="40"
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
                    </div>

                    <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                      {featuredPost.$createdAt && (
                        <time
                          dateTime={featuredPost.$createdAt}
                          className="text-xs font-medium text-[#737373] mb-3"
                        >
                          {formatDate(featuredPost.$createdAt)}
                        </time>
                      )}

                      <h3 className="text-2xl sm:text-3xl font-bold text-[#171717] leading-tight group-hover:text-[#635BFF] transition-colors">
                        {featuredPost.title}
                      </h3>

                      {featuredPost.content && (
                        <p className="mt-4 text-sm sm:text-base text-[#737373] leading-relaxed line-clamp-3">
                          {stripHtml(featuredPost.content)}
                        </p>
                      )}

                      <div className="mt-6 inline-flex items-center text-sm font-semibold text-[#635BFF]">
                        <span>Read featured story</span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="ml-1.5 transition-transform duration-150 group-hover:translate-x-1"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                </div>
              )}

              {/* Latest Posts Grid */}
              {remainingPosts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
                      Latest Stories
                    </h2>
                    {authStatus && (
                      <Link
                        to="/all-posts"
                        className="text-xs font-semibold text-[#635BFF] hover:underline"
                      >
                        View all &rarr;
                      </Link>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {remainingPosts.map((post) => (
                      <PostCard key={post.$id} {...post} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

export default Home;
