import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login as authLogin } from "../store/authSlice";
import { clearMyPosts } from "../store/postsSlice";
import { Button, Input, Logo } from "./index";
import { useDispatch } from "react-redux";
import authService from "../appwrite/auth";
import { useForm } from "react-hook-form";

function getSafeRedirectPath(from) {
  return typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//")
    ? from
    : "/";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [error, setError] = useState("");
  const redirectTo = getSafeRedirectPath(location.state?.from);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const login = async (data) => {
    setError("");

    try {
      const session = await authService.login(data);

      if (session) {
        const userData = await authService.getCurrentUser();

        if (userData) {
          dispatch(clearMyPosts());
          dispatch(authLogin({ userData }));
          navigate(redirectTo, { replace: true });
          return;
        }
      }

      setError("Unable to verify your account session. Please try again.");
    } catch (error) {
      console.error("Login error:", error);
      setError(error?.message || "Unable to log in. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center w-full px-4 py-12 sm:py-16">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 border border-[#E5E5E5] shadow-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <h1 className="text-center text-2xl font-extrabold text-[#171717]">
          Welcome back
        </h1>

        <p className="mt-2 text-center text-sm text-[#737373]">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-[#635BFF] hover:underline"
          >
            Sign up
          </Link>
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg bg-[#DC2626]/5 border border-[#DC2626]/20 px-4 py-3 text-sm text-[#DC2626] text-center"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(login)} className="mt-7 space-y-5">
          <div>
            <Input
              label="Email"
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                  message: "Please enter a valid email address",
                },
              })}
            />

            {errors.email && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              {...register("password", {
                required: "Password is required",
              })}
            />

            {errors.password && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Login;
