import React, { useId } from "react";

const Input = React.forwardRef(function Input(
  { label, type = "text", className = "", ...props },
  ref
) {
  const id = useId();
  return (
    <div className="w-full">
      {label && (
        <label
          className="block mb-1.5 text-sm font-medium text-[#171717]"
          htmlFor={id}
        >
          {label}
        </label>
      )}
      <input
        type={type}
        className={`px-3.5 py-2.5 rounded-lg bg-white text-[#171717] placeholder:text-[#737373]/70 text-sm outline-none border border-[#E5E5E5] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15 transition-all duration-150 w-full file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-[#635BFF]/10 file:text-[#635BFF] hover:file:bg-[#635BFF]/15 file:cursor-pointer ${className}`}
        ref={ref}
        {...props}
        id={id}
      />
    </div>
  );
});

export default Input;
