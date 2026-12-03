import React from "react";
import { ChevronDown, AlertCircle } from "lucide-react";

export default function Select({
  label,
  id,
  name,
  value,
  onChange,
  children,
  options = [],
  placeholder = "-- Select an option --",
  error,
  helperText,
  required = false,
  disabled = false,
  className = "",
  ...props
}) {
  const selectId = id || name || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-[#172033]"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full rounded-xl border bg-white text-xs sm:text-sm text-[#172033] py-2.5 pl-3.5 pr-10 appearance-none transition-all duration-150 cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-slate-200 hover:border-slate-300 focus:border-[#5B5CE2] focus:ring-2 focus:ring-[#5B5CE2]/15"
          }`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children
            ? children
            : options.map((opt) => (
                <option
                  key={typeof opt === "object" ? opt.value : opt}
                  value={typeof opt === "object" ? opt.value : opt}
                >
                  {typeof opt === "object" ? opt.label : opt}
                </option>
              ))}
        </select>

        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      {error ? (
        <p className="flex items-center gap-1 text-[11px] font-medium text-red-600 mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-500 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
}
