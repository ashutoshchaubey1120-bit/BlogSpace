import React, { useId } from "react";

function Select({ options, label, className = "", ...props }, ref) {
  const id = useId();

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block mb-1.5 text-sm font-medium text-[#171717]"
        >
          {label}
        </label>
      )}

      <select
        {...props}
        id={id}
        ref={ref}
        className={`px-3.5 py-2.5 rounded-lg bg-white text-[#171717] text-sm outline-none border border-[#E5E5E5] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15 transition-all duration-150 w-full capitalize ${className}`}
      >
        {options?.map((option) => (
          <option key={option} value={option} className="capitalize">
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default React.forwardRef(Select);
