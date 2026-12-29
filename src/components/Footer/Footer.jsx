import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Container from "../container/Container";
import Logo from "../Logo";

function Footer() {
  const authStatus = useSelector((state) => state.auth.status);

  return (
    <footer className="bg-white border-t border-[#E5E5E5] mt-16">
      <Container className="py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Branding */}
          <div className="sm:col-span-2">
            <Link to="/" className="inline-block mb-3">
              <Logo />
            </Link>
            <p className="text-sm text-[#737373] leading-relaxed max-w-sm">
              An editorial publishing space for thoughtful writers and curious
              readers. Share stories, technical deep-dives, and ideas with
              clarity.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#737373] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#171717] hover:text-[#635BFF] transition-colors"
                >
                  Home
                </Link>
              </li>
              {authStatus && (
                <>
                  <li>
                    <Link
                      to="/all-posts"
                      className="text-[#171717] hover:text-[#635BFF] transition-colors"
                    >
                      All Posts
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/my-posts"
                      className="text-[#171717] hover:text-[#635BFF] transition-colors"
                    >
                      My Posts
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Account / Writing */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#737373] mb-4">
              {authStatus ? "Publishing" : "Account"}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {authStatus ? (
                <li>
                  <Link
                    to="/add-post"
                    className="text-[#171717] hover:text-[#635BFF] transition-colors"
                  >
                    Write a Post
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="text-[#171717] hover:text-[#635BFF] transition-colors"
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="text-[#171717] hover:text-[#635BFF] transition-colors"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[#E5E5E5] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#737373]">
          <p>&copy; {new Date().getFullYear()} BlogSpace. All rights reserved.</p>
          <p>Crafted for clean, distraction-free publishing.</p>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
