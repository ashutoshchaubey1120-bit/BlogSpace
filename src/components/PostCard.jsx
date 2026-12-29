import appwriteService from "../appwrite/config";
import { Link } from "react-router-dom";
import { formatDate, stripHtml } from "../utils/formatters";

function PostCard({
  slug,
  title,
  featuredImage,
  content,
  $createdAt,
  status,
  showStatus = false,
}) {
  const excerpt = stripHtml(content);
  const formattedDate = formatDate($createdAt);

  return (
    <Link
      to={`/post/${slug}`}
      className="group flex flex-col h-full bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-xs hover:shadow-md hover:border-[#D4D4D4] transition-all duration-200"
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4F4F1]">
        {featuredImage ? (
          <img
            src={appwriteService.getFileView(featuredImage)}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-[#737373]/60 px-4">
            <svg
              width="28"
              height="28"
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

        {showStatus && status && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-xs ${
              status === "active"
                ? "bg-[#16A34A]/90 text-white"
                : "bg-[#171717]/80 text-white"
            }`}
          >
            {status === "active" ? "Published" : "Draft"}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {formattedDate && (
          <time
            dateTime={$createdAt}
            className="text-xs font-medium text-[#737373] mb-2"
          >
            {formattedDate}
          </time>
        )}

        <h2 className="text-lg font-bold text-[#171717] leading-snug line-clamp-2 group-hover:text-[#635BFF] transition-colors duration-150">
          {title}
        </h2>

        {excerpt && (
          <p className="mt-2 text-sm text-[#737373] leading-relaxed line-clamp-2">
            {excerpt}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center text-xs font-semibold text-[#635BFF]">
          <span>Read article</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-1 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default PostCard;
