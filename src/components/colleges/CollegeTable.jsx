"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Building2, MapPin, Eye, ChevronRight, Plus, Check } from "lucide-react";
import { useCompare } from "@/context/CompareContext";

/**
 * CollegeTable Component
 * Displays medical colleges in a responsive data table with compare support
 */
export default function CollegeTable({ colleges = [], onViewDetails }) {
  const router = useRouter();
  const { isCollegeSelected, toggleCollege } = useCompare();

  if (!colleges || colleges.length === 0) return null;

  const getTypeBadgeClass = (t = "") => {
    switch (t.toLowerCase()) {
      case "government":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "private":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "deemed":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "autonomous":
        return "bg-sky-50 text-sky-700 border-sky-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const handleRowClick = (col) => {
    if (onViewDetails) {
      onViewDetails(col);
    } else {
      router.push(`/colleges/${col._id}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-3.5 px-3 sm:px-4 w-12 text-center">
                Compare
              </th>
              <th scope="col" className="py-3.5 px-4 sm:px-6">
                Institution
              </th>
              <th scope="col" className="py-3.5 px-4 hidden md:table-cell">
                Type & Estd.
              </th>
              <th scope="col" className="py-3.5 px-4">
                Location
              </th>
              <th scope="col" className="py-3.5 px-4 hidden sm:table-cell">
                Intake / Degrees
              </th>
              <th scope="col" className="py-3.5 px-4 sm:px-6 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
            {colleges.map((col) => {
              const locationStr =
                col.location?.city && col.location?.state
                  ? `${col.location.city}, ${col.location.state}`
                  : col.location?.state || col.location?.city || col.location?.country || "India";

              const degreesCount = col.coursesCount || col.courses?.length || 10;
              const isSelected = isCollegeSelected(col._id);

              return (
                <tr
                  key={col._id}
                  onClick={() => handleRowClick(col)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleRowClick(col);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${col.name}`}
                  className={`transition-colors cursor-pointer group focus:outline-hidden ${
                    isSelected
                      ? "bg-indigo-50/40 hover:bg-indigo-50/60"
                      : "hover:bg-slate-50/80 focus:bg-slate-50"
                  }`}
                >
                  {/* Compare Checkbox / Pill */}
                  <td
                    className="py-4 px-3 sm:px-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCollege(col)}
                      className={`w-6 h-6 rounded-lg inline-flex items-center justify-center transition border ${
                        isSelected
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white border-slate-300 hover:border-indigo-400 text-transparent"
                      }`}
                      title={isSelected ? "Remove from compare" : "Add to compare"}
                    >
                      <Check className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "opacity-0"}`} />
                    </button>
                  </td>

                  {/* College Name & Avatar */}
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden text-indigo-600">
                        {col.logo ? (
                          <img
                            src={col.logo}
                            alt={col.name}
                            className="w-full h-full object-contain p-1"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <Building2 className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 text-sm">
                          {col.name}
                        </span>
                        {col.code && (
                          <span className="text-[11px] font-mono text-slate-400 block">
                            Code: {col.code}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Type & Est. */}
                  <td className="py-4 px-4 hidden md:table-cell">
                    <div className="space-y-1">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getTypeBadgeClass(
                          col.collegeType
                        )}`}
                      >
                        {col.collegeType || "Government"}
                      </span>
                      {col.establishedYear && (
                        <div className="text-[11px] text-slate-500 font-medium">
                          Estd. {col.establishedYear}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Location */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[160px]">{locationStr}</span>
                    </div>
                  </td>

                  {/* Available Degrees */}
                  <td className="py-4 px-4 hidden sm:table-cell">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/60 font-mono-numbers">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{degreesCount} Courses</span>
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-4 px-4 sm:px-6 text-right">
                    <div className="inline-flex items-center gap-1 font-bold text-indigo-600 group-hover:text-indigo-700 group-hover:translate-x-0.5 transition-all text-xs">
                      <span>View</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
