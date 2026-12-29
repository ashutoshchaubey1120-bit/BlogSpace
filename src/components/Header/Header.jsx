import { useState } from "react";
import { Container, Logo, LogoutBtn } from "../index";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

function Header() {
  const authStatus = useSelector((state) => state.auth.status);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      name: "Home",
      slug: "/",
      active: true,
    },
    {
      name: "All Posts",
      slug: "/all-posts",
      active: authStatus,
    },
    {
      name: "My Posts",
      slug: "/my-posts",
      active: authStatus,
    },
    {
      name: "Add Post",
      slug: "/add-post",
      active: authStatus,
      isAccent: true,
    },
    {
      name: "Login",
      slug: "/login",
      active: !authStatus,
    },
    {
      name: "Signup",
      slug: "/signup",
      active: !authStatus,
      isAccent: true,
    },
  ];

  const activeItems = navItems.filter((item) => item.active);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E5E5]">
      <Container>
        <nav
          className="flex h-16 items-center justify-between gap-4"
          aria-label="Primary navigation"
        >
          {/* Logo */}
          <Link
            to="/"
            aria-label="BlogSpace home"
            onClick={() => setMobileMenuOpen(false)}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-lg"
          >
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-1.5">
            {activeItems.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.slug}
                  end={item.slug === "/"}
                  className={({ isActive }) =>
                    item.isAccent
                      ? `inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                          isActive
                            ? "bg-[#4F46E5] text-white shadow-xs"
                            : "bg-[#635BFF] text-white hover:bg-[#5249F5]"
                        }`
                      : `inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                          isActive
                            ? "bg-[#635BFF]/10 text-[#635BFF]"
                            : "text-[#737373] hover:text-[#171717] hover:bg-[#FAFAF8]"
                        }`
                  }
                >
                  {item.name}
                </NavLink>
              </li>
            ))}

            {authStatus && (
              <li className="ml-1 pl-2 border-l border-[#E5E5E5]">
                <LogoutBtn />
              </li>
            )}
          </ul>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-[#171717] hover:bg-[#FAFAF8] border border-[#E5E5E5] transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-[#E5E5E5]">
            <ul className="flex flex-col gap-1">
              {activeItems.map((item) => (
                <li key={item.name}>
                  <NavLink
                    to={item.slug}
                    end={item.slug === "/"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block w-full px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                        item.isAccent
                          ? "bg-[#635BFF] text-white text-center mt-1"
                          : isActive
                            ? "bg-[#635BFF]/10 text-[#635BFF]"
                            : "text-[#171717] hover:bg-[#FAFAF8]"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                </li>
              ))}

              {authStatus && (
                <li className="pt-2 mt-1 border-t border-[#E5E5E5]">
                  <LogoutBtn
                    className="w-full justify-center"
                    onLoggedOut={() => setMobileMenuOpen(false)}
                  />
                </li>
              )}
            </ul>
          </div>
        )}
      </Container>
    </header>
  );
}

export default Header;
