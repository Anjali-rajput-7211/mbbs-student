"use client";

import React from "react";
import Link from "next/link";
import { SearchX, RotateCcw } from "lucide-react";

/**
 * Reusable EmptyState Component
 */
export default function EmptyState({
  title = "No Records Found",
  message = "We couldn't find any results matching your search or filters.",
  icon: Icon = SearchX,
  actionText = "Clear Filters",
  onAction,
  actionHref,
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#DCE4F0] p-10 text-center space-y-4 max-w-lg mx-auto my-8 shadow-xs">
      <div className="w-14 h-14 rounded-2xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center mx-auto">
        <Icon className="w-7 h-7" />
      </div>

      <div>
        <h3 className="text-base font-bold text-[#111A33]">{title}</h3>
        <p className="text-xs text-[#8491A7] mt-1 max-w-sm mx-auto leading-relaxed">
          {message}
        </p>
      </div>

      {(onAction || (actionText && actionHref)) && (
        <div className="pt-2">
          {onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold shadow-xs hover:bg-[#4a4bc9] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{actionText}</span>
            </button>
          ) : (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold shadow-xs hover:bg-[#4a4bc9] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{actionText}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
