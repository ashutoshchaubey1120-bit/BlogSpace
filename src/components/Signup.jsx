import { useState } from "react";
import authService from "../appwrite/auth";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../store/authSlice";
import { clearMyPosts } from "../store/postsSlice";
import { Button, Input, Logo } from "./index.js";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";

function getSafeRedirectPath(from) {
  return typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//")
    ? from
    : "/";
}

function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const redirectTo = getSafeRedirectPath(location.state?.from);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const create = async (data) => {
    setError("");

    try {
      const account = await authService.createAccount(data);

      if (!account) {
        setError("Unable to create account. Please try again.");
        return;
      }

      const currentUser = await authService.getCurrentUser();

      if (currentUser) {
        dispatch(clearMyPosts());
        dispatch(login({ userData: currentUser }));
        navigate(redirectTo, { replace: true });
        return;
      }

      setError(
        "Account created, but we could not verify an active session. Please sign in to continue."
      );
    } catch (error) {
      console.error("Signup error:", error);
      setError(
        error?.message || "Unable to create account. Please try again."
      );
    }
  };

  return (
    <div className="flex items-center justify-center w-full px-4 py-12 sm:py-16">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 border border-[#E5E5E5] shadow-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <h1 className="text-center text-2xl font-extrabold text-[#171717]">
          Create your account
        </h1>

        <p className="mt-2 text-center text-sm text-[#737373]">
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-[#635BFF] hover:underline"
          >
            Sign in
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

        <form onSubmit={handleSubmit(create)} className="mt-7 space-y-5">
          <div>
            <Input
              label="Full Name"
              placeholder="Jane Doe"
              autoComplete="name"
              {...register("name", {
                required: "Full name is required",
                validate: (value) =>
                  value.trim().length > 0 || "Full name cannot be empty",
              })}
            />

            {errors.name && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.name.message}
              </p>
            )}
          </div>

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
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              })}
            />

            {errors.password && (
              <p className="text-[#DC2626] text-xs mt-1.5">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Signup;
