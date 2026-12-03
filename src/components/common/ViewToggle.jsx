"use client";

import React from "react";
import { LayoutGrid, Table } from "lucide-react";

/**
 * Reusable ViewToggle Component
 * Allows switching between Card (Grid) View and Table View
 */
export default function ViewToggle({ view = "card", onViewChange }) {
  return (
    <div
      role="group"
      aria-label="View mode toggle"
      className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl shadow-xs"
    >
      <button
        type="button"
        onClick={() => onViewChange && onViewChange("card")}
        aria-pressed={view === "card"}
        aria-label="Card View"
        title="Card View"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          view === "card"
            ? "bg-indigo-600 text-white shadow-xs"
            : "text-slate-500 hover:text-slate-900 hover:bg-white"
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Cards</span>
      </button>

      <button
        type="button"
        onClick={() => onViewChange && onViewChange("table")}
        aria-pressed={view === "table"}
        aria-label="Table View"
        title="Table View"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          view === "table"
            ? "bg-indigo-600 text-white shadow-xs"
            : "text-slate-500 hover:text-slate-900 hover:bg-white"
        }`}
      >
        <Table className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Table</span>
      </button>
    </div>
  );
}
