"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCompare } from "@/context/CompareContext";
import { ArrowRight, Trash2, X, Scale, Building2, CheckCircle2 } from "lucide-react";

export default function CompareFloatingBar() {
  const router = useRouter();
  const { selectedColleges, count, removeCollege, clearAll, isLoaded } = useCompare();

  if (!isLoaded || count === 0) return null;

  return (
    <div
      role="region"
      aria-label="College Comparison Floating Bar"
      className="fixed bottom-4 left-3 right-3 sm:left-6 sm:right-6 md:left-auto md:right-8 md:max-w-4xl z-40 bg-slate-900/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-700/80 shadow-2xl shadow-slate-950/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        {/* Left: Indicator & Selected Chips */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-extrabold text-white">
                  {count} {count === 1 ? "College" : "Colleges"}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/20 px-1.5 py-0.2 rounded border border-indigo-400/30">
                  Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Select any number of colleges to compare side by side
              </p>
            </div>
          </div>

          {/* Selected College Chips (horizontal scroll on mobile/desktop) */}
          <div className="hidden md:flex items-center gap-1.5 overflow-x-auto max-w-sm lg:max-w-md py-1 pr-1 scrollbar-thin">
            {selectedColleges.map((col) => {
              const colId = col._id || col.id;
              const name = col.name || "Medical College";
              return (
                <div
                  key={colId}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 shrink-0 max-w-[140px] shadow-xs group"
                >
                  <span className="truncate">{name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCollege(colId);
                    }}
                    title={`Remove ${name}`}
                    className="text-slate-400 hover:text-rose-400 p-0.5 rounded transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700/60 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>

          <Link
            href="/colleges/compare"
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <span>Compare Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
