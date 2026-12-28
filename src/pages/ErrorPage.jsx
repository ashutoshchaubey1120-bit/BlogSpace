import { Link, useRouteError } from "react-router-dom";
import { Container, Button } from "../components";

function ErrorPage() {
  const error = useRouteError();

  const isNotFound =
    !error ||
    error?.status === 404 ||
    error?.statusText === "Not Found";

  return (
    <div className="w-full py-20 sm:py-28">
      <Container>
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-12 text-center shadow-xs">
          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#635BFF]/10 text-[#635BFF] text-xs font-bold mb-4">
            {isNotFound ? "404" : "Error"}
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mb-3">
            {isNotFound ? "Page not found" : "Something went wrong"}
          </h1>

          <p className="text-sm text-[#737373] leading-relaxed mb-8">
            {isNotFound
              ? "The page you are looking for doesn't exist or may have been moved."
              : error?.statusText ||
                error?.message ||
                "An unexpected error occurred."}
          </p>

          <Link to="/">
            <Button className="px-6 py-2.5">Back to Home</Button>
          </Link>
        </div>
      </Container>
    </div>
  );
}

export default ErrorPage;
