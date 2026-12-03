"use client";

import React from "react";
import { Search, X, SlidersHorizontal, ArrowUpDown } from "lucide-react";

/**
 * Reusable SearchFilters Component
 * Handles unified search input, custom dropdown filters, sorting, and clear filters action
 */
export default function SearchFilters({
  search = "",
  onSearchChange,
  searchPlaceholder = "Search by name, code, or city...",
  filters = {}, // e.g. { type: 'all', state: 'all' }
  onFilterChange, // (key, value) => void
  filterConfigs = [], // [ { key: 'type', label: 'All Types', options: [{ label, value }] } ]
  sort = "name_asc",
  onSortChange,
  sortOptions = [
    { label: "Name (A - Z)", value: "name_asc" },
    { label: "Name (Z - A)", value: "name_desc" },
    { label: "Established (Newest)", value: "year_desc" },
    { label: "Established (Oldest)", value: "year_asc" },
  ],
  onClearFilters,
  totalResults = 0,
}) {
  const isSearchActive = Boolean(search && search.trim());
  const isAnyFilterActive = Object.values(filters).some(
    (val) => val && val !== "all"
  );
  const showClear = isSearchActive || isAnyFilterActive;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3.5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 transition focus:outline-hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange && onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns and Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          {filterConfigs.map((cfg) => (
            <div key={cfg.key} className="min-w-32">
              <select
                value={filters[cfg.key] || "all"}
                onChange={(e) =>
                  onFilterChange && onFilterChange(cfg.key, e.target.value)
                }
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-hidden cursor-pointer transition"
              >
                <option value="all">{cfg.label}</option>
                {cfg.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {/* Sort Selector */}
          {onSortChange && sortOptions.length > 0 && (
            <div className="min-w-36">
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-hidden cursor-pointer transition"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Clear Filters Button */}
          {showClear && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-rose-200/60"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter status row */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
        <div>
          Showing <strong className="text-slate-900 font-mono-numbers">{totalResults}</strong> colleges
          {isSearchActive && (
            <span> matching &ldquo;<span className="text-indigo-600 font-bold">{search}</span>&rdquo;</span>
          )}
        </div>
        {showClear && (
          <span className="text-[11px] text-amber-600 font-bold">
            Filters Active
          </span>
        )}
      </div>
    </div>
  );
}
