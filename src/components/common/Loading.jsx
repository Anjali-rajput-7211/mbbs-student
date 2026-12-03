"use client";

import React from "react";
import { GraduationCap, Loader2 } from "lucide-react";

/**
 * Reusable Loading Spinner Component
 */
export default function Loading({
  message = "Loading records...",
  fullScreen = false,
}) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center p-12 space-y-4"
    >
      <div className="relative flex items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-[#5B5CE2]/10 flex items-center justify-center text-[#5B5CE2]">
          <GraduationCap className="w-7 h-7 animate-pulse text-[#5B5CE2]" />
        </div>
        <div className="absolute inset-0 rounded-2xl border-2 border-[#5B5CE2] border-t-transparent animate-spin" />
      </div>

      <div className="text-center">
        <p className="text-sm font-bold text-[#111A33]">{message}</p>
        <p className="text-xs text-[#8491A7] mt-0.5">Fetching latest verified data</p>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
