"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Reusable ErrorMessage Component
 */
export default function ErrorMessage({
  title = "Something went wrong",
  message = "Failed to load records from server. Please verify your connection and try again.",
  onRetry,
}) {
  return (
    <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-6 sm:p-8 text-center max-w-lg mx-auto my-6 space-y-3">
      <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-6 h-6" />
      </div>

      <div>
        <h4 className="text-base font-bold text-rose-900">{title}</h4>
        <p className="text-xs text-rose-700 mt-1 max-w-md mx-auto leading-relaxed">
          {message}
        </p>
      </div>

      {onRetry && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}
    </div>
  );
}
