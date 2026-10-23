import React from "react";
import Link from "next/link";
import { GraduationCap, MapPin, Building2, ChevronRight, Award } from "lucide-react";

export default function CollegeCard({ college }) {
  if (!college) return null;

  const {
    _id,
    name,
    code,
    collegeType = "Medical College",
    university,
    location = {},
    contact = {},
    website,
    totalSeats,
  } = college;

  const universityName =
    typeof university === "object" && university?.name
      ? university.name
      : "Affiliated Medical University";

  const locationStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || location.city || "India";

  return (
    <div className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] hover:shadow-lg hover:shadow-[#5B5CE2]/10 transition-all duration-200 flex flex-col justify-between group">
      <div className="space-y-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#3B82F6]/10 text-[#3B82F6] uppercase tracking-wider">
            {collegeType}
          </span>
          {code && (
            <span className="text-[10px] font-mono font-bold text-[#8491A7] bg-[#F5F8FC] px-2 py-0.5 rounded border border-[#DCE4F0]">
              Code: {code}
            </span>
          )}
        </div>

        {/* College Name */}
        <div>
          <h3 className="text-base font-bold text-[#111A33] group-hover:text-[#5B5CE2] transition-colors line-clamp-2">
            {name}
          </h3>
          <p className="text-xs text-[#8491A7] mt-1 flex items-center gap-1.5 truncate">
            <Building2 className="w-3.5 h-3.5 text-[#5B5CE2] shrink-0" />
            <span className="truncate">{universityName}</span>
          </p>
        </div>

        {/* Location & Details */}
        <div className="space-y-1.5 pt-1 text-xs text-[#8491A7]">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{locationStr}</span>
          </div>
          {totalSeats ? (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#25334D]">
              <Award className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{totalSeats} MBBS Annual Intake Seats</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer / Action */}
      <div className="mt-4 pt-3.5 border-t border-[#DCE4F0]/60 flex items-center justify-between">
        <Link
          href={`/student/applications/new?collegeId=${_id}`}
          className="text-xs font-bold text-[#5B5CE2] hover:underline"
        >
          Select in Counselling
        </Link>
        <Link
          href={`/colleges/${_id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#111A33] hover:text-[#5B5CE2] transition group-hover:translate-x-0.5"
        >
          <span>View College</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
