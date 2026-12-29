function PageLoader() {
  return (
    <div className="w-full py-20 flex flex-col items-center justify-center text-center px-4">
      <div className="h-7 w-7 rounded-full border-2 border-[#E5E5E5] border-t-[#635BFF] animate-spin mb-3" />
      <p className="text-sm font-medium text-[#737373]">Loading page...</p>
    </div>
  );
}

export default PageLoader;
