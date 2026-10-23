import React from "react";
import Link from "next/link";
import { Building2, MapPin, Globe, ExternalLink, GraduationCap, ChevronRight } from "lucide-react";

export default function UniversityCard({ university }) {
  if (!university) return null;

  const {
    _id,
    name,
    shortName,
    type = "University",
    location = {},
    website,
    establishedYear,
    collegesCount,
  } = university;

  const locationStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || location.city || "India";

  return (
    <div className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] hover:shadow-lg hover:shadow-[#5B5CE2]/10 transition-all duration-200 flex flex-col justify-between group">
      <div className="space-y-3">
        {/* Type & Year badges */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#5B5CE2]/10 text-[#5B5CE2] uppercase tracking-wider">
            {type}
          </span>
          {establishedYear && (
            <span className="text-[11px] font-semibold text-[#8491A7]">
              Estd. {establishedYear}
            </span>
          )}
        </div>

        {/* University Name */}
        <div>
          <h3 className="text-base font-bold text-[#111A33] group-hover:text-[#5B5CE2] transition-colors line-clamp-2">
            {name}
          </h3>
          {shortName && (
            <p className="text-xs font-semibold text-[#8491A7] mt-0.5">({shortName})</p>
          )}
        </div>

        {/* Location & Website */}
        <div className="space-y-1.5 pt-1 text-xs text-[#8491A7]">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#5B5CE2] shrink-0" />
            <span className="truncate">{locationStr}</span>
          </div>
          {website && (
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <a
                href={website.startsWith("http") ? website : `https://${website}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#5B5CE2] truncate underline decoration-slate-300"
              >
                {website.replace(/^https?:\/\//, "")}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-4 pt-3.5 border-t border-[#DCE4F0]/60 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#8491A7] flex items-center gap-1">
          <Building2 className="w-3.5 h-3.5 text-[#5B5CE2]" />
          <span>Affiliated Colleges</span>
        </span>
        <Link
          href={`/universities/${_id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#5B5CE2] hover:text-[#4243b8] transition group-hover:translate-x-0.5"
        >
          <span>View University</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
