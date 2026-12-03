"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, MapPin, Eye, ChevronRight, CheckCircle2 } from "lucide-react";

/**
 * UniversityTable Component
 * Displays universities in a responsive data table
 */
export default function UniversityTable({ universities = [], onViewDetails }) {
  const router = useRouter();

  if (!universities || universities.length === 0) return null;

  const getTypeBadgeClass = (t = "") => {
    switch (t.toLowerCase()) {
      case "central":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "state":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "deemed":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "private":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-[#5B5CE2]/10 text-[#5B5CE2] border-[#5B5CE2]/20";
    }
  };

  const handleRowClick = (university) => {
    if (onViewDetails) {
      onViewDetails(university);
    } else {
      router.push(`/universities/${university._id}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#DCE4F0] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F8FC] border-b border-[#DCE4F0] text-[11px] font-extrabold uppercase tracking-wider text-[#8491A7]">
              <th scope="col" className="py-3.5 px-4 sm:px-6">
                University Name
              </th>
              <th scope="col" className="py-3.5 px-4 hidden md:table-cell">
                Code / Short Name
              </th>
              <th scope="col" className="py-3.5 px-4 hidden sm:table-cell">
                Type
              </th>
              <th scope="col" className="py-3.5 px-4">
                Location
              </th>
              <th scope="col" className="py-3.5 px-4 text-center">
                Affiliated Colleges
              </th>
              <th scope="col" className="py-3.5 px-4 sm:px-6 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4F0]/70 text-xs text-[#25334D]">
            {universities.map((uni) => {
              const locationStr =
                uni.location?.city && uni.location?.state
                  ? `${uni.location.city}, ${uni.location.state}`
                  : uni.location?.state || uni.location?.city || uni.location?.country || "India";

              const collegesCount = uni.collegesCount ?? (uni.colleges?.length || 0);

              return (
                <tr
                  key={uni._id}
                  onClick={() => handleRowClick(uni)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleRowClick(uni);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${uni.name}`}
                  className="hover:bg-[#F5F8FC]/80 transition cursor-pointer group focus:outline-hidden focus:bg-[#F5F8FC]"
                >
                  {/* Name and Logo */}
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] flex items-center justify-center shrink-0 text-[#5B5CE2] font-black text-xs overflow-hidden">
                        {uni.logo ? (
                          <img
                            src={uni.logo}
                            alt=""
                            className="w-full h-full object-contain p-0.5"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <Building2 className="w-4 h-4 text-[#5B5CE2]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <span className="font-bold text-[#111A33] group-hover:text-[#5B5CE2] transition line-clamp-1">
                          {uni.name}
                        </span>
                        {uni.establishedYear && (
                          <span className="text-[11px] text-[#8491A7] block">
                            Estd. {uni.establishedYear}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Code */}
                  <td className="py-4 px-4 hidden md:table-cell">
                    {uni.shortName ? (
                      <span className="font-mono font-bold text-[11px] text-[#8491A7] bg-[#F5F8FC] px-2 py-0.5 rounded border border-[#DCE4F0]">
                        {uni.shortName}
                      </span>
                    ) : (
                      <span className="text-[#8491A7]">—</span>
                    )}
                  </td>

                  {/* Type */}
                  <td className="py-4 px-4 hidden sm:table-cell">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${getTypeBadgeClass(
                        uni.type
                      )}`}
                    >
                      {uni.type || "University"}
                    </span>
                  </td>

                  {/* Location */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5 text-xs text-[#8491A7]">
                      <MapPin className="w-3.5 h-3.5 text-[#5B5CE2] shrink-0" />
                      <span className="truncate max-w-[150px] sm:max-w-[200px]">
                        {locationStr}
                      </span>
                    </div>
                  </td>

                  {/* Affiliated Colleges */}
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-7 h-6 px-2 rounded-full bg-[#5B5CE2]/10 text-[#5B5CE2] font-extrabold text-xs">
                      {collegesCount}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-4 sm:px-6 text-right">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 group-hover:bg-[#5B5CE2] text-[#5B5CE2] group-hover:text-white text-xs font-bold transition">
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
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
