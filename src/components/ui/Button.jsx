import React from "react";
import { Loader2 } from "lucide-react";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  icon: Icon = null,
  iconPosition = "left",
  type = "button",
  onClick,
  ...props
}) {
  const baseClasses =
    "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 select-none active:scale-[0.98]";

  const variantClasses = {
    primary:
      "bg-[#5B5CE2] hover:bg-[#4E4FD1] text-white shadow-sm shadow-[#5B5CE2]/30 border border-transparent",
    secondary:
      "bg-[#111A33] hover:bg-[#182440] text-white shadow-sm border border-transparent",
    outline:
      "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs hover:border-slate-300",
    ghost:
      "bg-transparent hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-transparent",
    danger:
      "bg-[#DC2626] hover:bg-red-700 text-white shadow-sm shadow-red-500/20 border border-transparent",
    success:
      "bg-[#16A34A] hover:bg-emerald-700 text-white shadow-sm shadow-emerald-500/20 border border-transparent",
  };

  const sizeClasses = {
    sm: "text-xs px-3 py-1.5 gap-1.5",
    md: "text-xs sm:text-sm px-4 py-2.5 gap-2",
    lg: "text-sm sm:text-base px-5 py-3 gap-2.5 font-bold",
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant] || variantClasses.primary} ${
        sizeClasses[size] || sizeClasses.md
      } ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === "left" && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
          {Icon && iconPosition === "right" && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
}
