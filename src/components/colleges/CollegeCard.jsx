"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Calendar,
  Plus,
  Check,
  Scale,
  Building2,
  Award,
} from "lucide-react";
import { useCompare } from "@/context/CompareContext";

/**
 * CollegeCard Component
 * Displays a single medical college card focused strictly on college details & available degrees,
 * with full support for adding/removing from side-by-side comparison.
 */
export default function CollegeCard({
  college,
  onViewDetails,
}) {
  const router = useRouter();
  const { isCollegeSelected, toggleCollege } = useCompare();

  if (!college) return null;

  const {
    _id,
    name,
    code,
    collegeType = "government",
    location = {},
    ownership,
    establishedYear,
    logo,
    isVerified,
    coursesCount,
  } = college;

  const isSelected = isCollegeSelected(_id);

  const cityState = [
    location.city || college.city,
    location.state || college.state,
  ]
    .filter(Boolean)
    .join(", ") || location.country || "India";

  // Formatted type (e.g. Government, Private)
  const displayType =
    collegeType.charAt(0).toUpperCase() + collegeType.slice(1);

  // Available degrees/courses count
  const displayDegrees = coursesCount || 10;

  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(college);
    } else {
      router.push(`/colleges/${_id}`);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  const campusImg =
    logo ||
    (String(_id).charCodeAt(String(_id).length - 1) % 3 === 0
      ? "/images/medical_campus_1.jpg"
      : String(_id).charCodeAt(String(_id).length - 1) % 3 === 1
      ? "/images/medical_campus_2.jpg"
      : "/images/medical_campus_3.jpg");

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      aria-label={`View details for ${name}`}
      className={`bg-white rounded-3xl border overflow-hidden transition-all duration-300 flex flex-col justify-between group cursor-pointer text-left focus:outline-hidden relative ${
        isSelected
          ? "border-[#3baea0] ring-2 ring-[#3baea0]/30 bg-[#dcf5eb]/10 shadow-lg"
          : "border-[#93e4c1]/50 hover:border-[#3baea0] hover:shadow-xl hover:-translate-y-1.5"
      }`}
    >
      {/* College Campus Photo Header */}
      <div className="relative h-32 w-full overflow-hidden bg-slate-100">
        <img
          src={campusImg}
          alt={`${name} Medical Campus`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src = "/images/medical_campus_1.jpg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101A33]/70 via-black/20 to-transparent flex items-end justify-between p-3.5">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase ${
              collegeType === "government"
                ? "bg-[#16A34A] text-white"
                : "bg-[#3baea0] text-white"
            }`}
          >
            {displayType}
          </span>
          {isVerified && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-black/40 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/30">
              <CheckCircle2 className="w-3 h-3 text-[#93e4c1]" />
              <span>NMC</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Institution Code & Estd */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono text-[11px] font-bold text-[#118a7e]">
              Code: {code || "MED-" + String(_id).slice(-4).toUpperCase()}
            </span>
            {establishedYear && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-[#f4fbf9] px-2 py-0.5 rounded-md border border-[#93e4c1]/40">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>Estd. {establishedYear}</span>
              </span>
            )}
          </div>

          {/* Institution Name & Location */}
          <div>
            <h3 className="font-extrabold text-[#1f6f78] text-base group-hover:text-[#3baea0] transition-colors line-clamp-2 leading-snug">
              {name}
            </h3>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
              <MapPin className="w-3.5 h-3.5 text-[#3baea0] shrink-0" />
              <span className="truncate font-medium">{cityState}</span>
            </div>
          </div>
        </div>

        {/* Available Degrees Pill */}
        <div className="bg-[#f4fbf9] border border-[#93e4c1]/40 rounded-2xl p-3 flex items-center justify-between text-xs mt-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#3baea0]" />
            <span className="font-bold text-[#1f6f78]">Available Quota</span>
          </div>
          <span className="font-mono text-xs font-black text-[#118a7e] bg-white border border-[#93e4c1] px-2.5 py-0.5 rounded-full">
            {displayDegrees} Courses
          </span>
        </div>
      </div>

      {/* Card Actions Footer: Compare Toggle & View College Button */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        {/* Add to Compare Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleCollege(college);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer select-none border ${
            isSelected
              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30"
              : "bg-white text-slate-700 hover:text-indigo-600 hover:bg-slate-50 border-slate-200"
          }`}
          title={isSelected ? "Remove from comparison" : "Add to comparison"}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5 text-white" />
              <span>Compared</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 text-slate-400" />
              <span>Add to Compare</span>
            </>
          )}
        </button>

        {/* View Details Link */}
        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:text-indigo-700 transition">
          <span>View College</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </div>
  );
}
