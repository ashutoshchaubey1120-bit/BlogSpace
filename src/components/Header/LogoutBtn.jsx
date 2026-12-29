import { useState } from "react";
import { useDispatch } from "react-redux";
import authService from "../../appwrite/auth";
import { logout } from "../../store/authSlice";
import { clearMyPosts } from "../../store/postsSlice";

function LogoutBtn({ className = "", onLoggedOut }) {
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const logoutHandler = async () => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await authService.logout();
      dispatch(clearMyPosts());
      dispatch(logout());
      if (onLoggedOut) onLoggedOut();
    } catch (err) {
      console.error("Logout failed:", err);
      setError(err?.message || "Unable to log out.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        disabled={loading}
        title={error || undefined}
        className={`inline-flex items-center px-3.5 py-2 rounded-lg text-sm font-medium text-[#737373] hover:text-[#DC2626] hover:bg-[#DC2626]/5 transition-colors duration-150 cursor-pointer disabled:opacity-50 ${className}`}
        onClick={logoutHandler}
      >
        {loading ? "Logging out..." : "Logout"}
      </button>

      {error && (
        <p
          role="alert"
          className="md:absolute md:right-0 md:top-full md:mt-1 md:whitespace-nowrap rounded-md bg-white border border-[#DC2626]/30 px-2.5 py-1 text-xs text-[#DC2626] shadow-sm mt-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default LogoutBtn;
