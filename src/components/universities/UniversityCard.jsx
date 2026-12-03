"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  MapPin,
  ChevronRight,
  Award,
} from "lucide-react";

/**
 * UniversityCard Component
 * Displays a single university adhering strictly to the user's portal layout
 */
export default function UniversityCard({ university, onViewDetails }) {
  const router = useRouter();

  if (!university) return null;

  const {
    _id,
    name,
    shortName,
    type = "state",
    location = {},
    establishedYear,
    logo,
    colleges = [],
    collegesCount = colleges.length,
    accreditation = [],
    recognition = [],
  } = university;

  const locationStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || location.city || location.country || "India";

  // Type formatted as "Government University", "State University", etc.
  const formatType = (t = "") => {
    const raw = t.toLowerCase();
    if (raw === "central" || raw === "state") {
      return `${t.charAt(0).toUpperCase() + t.slice(1)} University`;
    }
    if (raw === "government" || raw === "private") {
      return `${t.charAt(0).toUpperCase() + t.slice(1)} University`;
    }
    return `${t.charAt(0).toUpperCase() + t.slice(1)} University`;
  };

  // Top accreditation or recognition summary
  const topAccreditation =
    accreditation && accreditation.length > 0
      ? `${accreditation[0].name}${accreditation[0].grade ? ` (${accreditation[0].grade})` : ""}`
      : recognition && recognition.length > 0
      ? `Recognized: ${recognition[0].name}`
      : "UGC / NMC Recognized";

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(university);
    } else {
      router.push(`/universities/${_id}`);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-label={`View details for ${name}`}
      className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] hover:shadow-lg hover:shadow-[#5B5CE2]/10 transition-all duration-200 flex flex-col justify-between group cursor-pointer text-left focus:outline-hidden focus:ring-2 focus:ring-[#5B5CE2]"
    >
      <div className="space-y-3">
        {/* Top Header: Logo / 🎓 Icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] flex items-center justify-center shrink-0 overflow-hidden text-[#5B5CE2] group-hover:border-[#5B5CE2]/40 transition text-2xl">
              {logo ? (
                <img
                  src={logo}
                  alt={name}
                  className="w-full h-full object-contain p-1"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span>🎓</span>
              )}
            </div>

            <div>
              <span className="text-[11px] font-bold text-[#5B5CE2] bg-[#5B5CE2]/10 px-2 py-0.5 rounded-md inline-block">
                {formatType(type)}
              </span>
              {shortName && (
                <span className="text-[10px] font-mono font-bold text-[#8491A7] ml-1.5">
                  ({shortName})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* University Name */}
        <div>
          <h3 className="text-base font-bold text-[#111A33] group-hover:text-[#5B5CE2] transition-colors line-clamp-2">
            {name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-[#8491A7] mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{locationStr}</span>
          </div>
        </div>

        {/* Established & Accreditation */}
        <div className="p-2.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]/80 space-y-1 text-xs">
          <div className="flex items-center justify-between text-[#25334D]">
            <span className="text-[#8491A7]">Established:</span>
            <span className="font-bold text-[#111A33]">
              {establishedYear ? establishedYear : "XXXX"}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#25334D]">
            <span className="text-[#8491A7]">Accreditation:</span>
            <span className="font-semibold text-emerald-700 truncate max-w-[160px] text-right">
              {topAccreditation}
            </span>
          </div>
        </div>

        {/* Affiliated Colleges Count */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111A33] pt-0.5">
          <Building2 className="w-3.5 h-3.5 text-[#5B5CE2] shrink-0" />
          <span>
            Affiliated Colleges:{" "}
            <strong className="text-[#5B5CE2] font-black">{collegesCount}</strong>
          </span>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-4 pt-3 border-t border-[#DCE4F0] flex items-center justify-end">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B5CE2]/10 group-hover:bg-[#5B5CE2] text-[#5B5CE2] group-hover:text-white text-xs font-bold transition">
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  );
}
