function Logo({ width }) {
  return (
    <div
      style={width ? { width } : undefined}
      className="inline-flex items-center gap-2.5 select-none"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#635BFF] text-white shadow-xs">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </span>
      <span className="font-bold text-xl tracking-tight text-[#171717]">
        Blog<span className="text-[#635BFF]">Space</span>
      </span>
    </div>
  );
}

export default Logo;
