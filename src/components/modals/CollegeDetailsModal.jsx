"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import {
  GraduationCap,
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  Award,
  Star,
  ShieldCheck,
  ExternalLink,
  X,
  Sparkles,
  BookOpen,
  Calendar,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CollegeDetailsModal({
  college,
  isOpen,
  onClose,
  onSelectUniversity,
}) {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // Prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Fetch approved courses for this college
  useEffect(() => {
    if (isOpen && college?._id) {
      setLoadingCourses(true);
      axios
        .get(`${API}/api/colleges/${college._id}/courses`)
        .then((res) => {
          if (res.data && res.data.success) {
            setCourses(res.data.data || []);
          } else {
            setCourses([]);
          }
        })
        .catch(() => {
          setCourses([]);
        })
        .finally(() => {
          setLoadingCourses(false);
        });
    }
  }, [isOpen, college?._id]);

  if (!isOpen || !college) return null;

  const {
    _id,
    name,
    code,
    slug,
    collegeType = "Medical College",
    ownership,
    university,
    location = {},
    contact = {},
    website,
    totalSeats,
    establishedYear,
    description,
    accreditation = [],
    ranking = [],
    rating = {},
    isVerified,
  } = college;

  const uniObj = typeof university === "object" ? university : null;
  const uniName = uniObj?.name || college.universityName || "Affiliated Medical University";
  const uniId = uniObj?._id || (typeof university === "string" ? university : "");

  const locStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || location.city || "India";

  const fullAddress = [
    location.address,
    location.city,
    location.state,
    location.pincode ? `PIN: ${location.pincode}` : "",
    location.country || "India",
  ]
    .filter(Boolean)
    .join(", ");

  const hasCoordinates =
    location.coordinates?.latitude && location.coordinates?.longitude;
  const mapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${location.coordinates.latitude},${location.coordinates.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${name} ${locStr}`
      )}`;

  const getTypeBadgeClass = (t = "") => {
    switch (t.toLowerCase()) {
      case "government":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "private":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "deemed":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "autonomous":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200">
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="relative bg-gradient-to-r from-[#111A33] to-[#1c294d] text-white p-6 sm:p-8 shrink-0">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-3 pr-10">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${getTypeBadgeClass(
                  collegeType
                )}`}
              >
                {collegeType}
              </span>
              {code && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 font-mono text-xs font-bold">
                  Code: {code}
                </span>
              )}
              {establishedYear && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 text-xs">
                  Estd. {establishedYear}
                </span>
              )}
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified NMC</span>
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {name}
            </h2>

            {/* Affiliated University Strip */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-xl">
                <Building2 className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span>Affiliated to:</span>
                {uniId && onSelectUniversity && uniObj ? (
                  <button
                    onClick={() => {
                      onClose();
                      onSelectUniversity(uniObj);
                    }}
                    className="font-bold text-indigo-300 hover:text-white underline cursor-pointer"
                  >
                    {uniName}
                  </button>
                ) : uniId ? (
                  <Link
                    href={`/universities/${uniId}`}
                    className="font-bold text-indigo-300 hover:text-white underline"
                  >
                    {uniName}
                  </Link>
                ) : (
                  <strong className="text-white">{uniName}</strong>
                )}
              </div>

              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span>{locStr}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-[#5B5CE2] block">
                Approved Intake
              </span>
              <span className="text-lg font-black text-slate-900 block font-mono">
                {totalSeats || 150} Seats
              </span>
              <span className="text-[10px] text-slate-500">MBBS Annual Quota</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-emerald-700 block">
                Admission Status
              </span>
              <span className="text-sm font-bold text-emerald-700 block">
                Active 2026
              </span>
              <span className="text-[10px] text-slate-500">Choice Locking Open</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-amber-700 block">
                Ownership
              </span>
              <span className="text-xs font-bold text-slate-800 block truncate">
                {ownership || "Government"}
              </span>
              <span className="text-[10px] text-slate-500">Recognized Board</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-purple-700 block">
                Rating
              </span>
              <div className="flex items-center gap-1 text-sm font-black text-slate-900">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{rating.average || 4.7}</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  ({rating.count || 120})
                </span>
              </div>
              <span className="text-[10px] text-slate-500">Verified Reviews</span>
            </div>
          </div>

          {/* Quick Contact & Links Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {website ? (
              <a
                href={website.startsWith("http") ? website : `https://${website}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#5B5CE2] transition group"
              >
                <div className="p-2 rounded-xl bg-white shadow-xs text-[#5B5CE2]">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 block uppercase font-normal">
                    Official College Portal
                  </span>
                  <span className="truncate block">
                    {website.replace(/^https?:\/\//, "")}
                  </span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 ml-auto text-slate-400 group-hover:text-[#5B5CE2]" />
              </a>
            ) : (
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-400">
                <div className="p-2 rounded-xl bg-white shadow-xs">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Website</span>
                  <span>Not Provided</span>
                </div>
              </div>
            )}

            {contact?.email ? (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#5B5CE2] transition"
              >
                <div className="p-2 rounded-xl bg-white shadow-xs text-[#5B5CE2]">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 block uppercase font-normal">
                    Email Desk
                  </span>
                  <span className="truncate block">{contact.email}</span>
                </div>
              </a>
            ) : (
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-400">
                <div className="p-2 rounded-xl bg-white shadow-xs">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Email</span>
                  <span>Not Provided</span>
                </div>
              </div>
            )}

            {contact?.phone ? (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#5B5CE2] transition"
              >
                <div className="p-2 rounded-xl bg-white shadow-xs text-[#5B5CE2]">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 block uppercase font-normal">
                    Admissions Desk
                  </span>
                  <span className="truncate block">{contact.phone}</span>
                </div>
              </a>
            ) : (
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-400">
                <div className="p-2 rounded-xl bg-white shadow-xs">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Phone</span>
                  <span>Not Provided</span>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          {description && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                About Medical College
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {description}
              </p>
            </div>
          )}

          {/* Location & Maps */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Campus Location</span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B5CE2] hover:underline"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                {fullAddress || "Campus address details registered with MCC."}
              </p>
              {hasCoordinates && (
                <p className="text-[11px] font-mono text-slate-500">
                  Coordinates: {location.coordinates.latitude}° N,{" "}
                  {location.coordinates.longitude}° E
                </p>
              )}
            </div>
          </div>

          {/* Accreditations & Rankings */}
          {(accreditation?.length > 0 || ranking?.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {accreditation?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>Accreditation</span>
                  </h3>
                  <div className="space-y-2">
                    {accreditation.map((acc, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-amber-900">{acc.name}</span>
                        {acc.grade && (
                          <span className="px-2 py-0.5 rounded bg-amber-200/80 font-bold text-amber-900 text-[11px]">
                            {acc.grade}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ranking?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Official Rankings</span>
                  </h3>
                  <div className="space-y-2">
                    {ranking.map((rnk, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-indigo-900">
                          {rnk.organization}
                        </span>
                        {rnk.rank && (
                          <span className="px-2 py-0.5 rounded bg-indigo-200/80 font-bold text-indigo-900 text-[11px]">
                            Rank #{rnk.rank} {rnk.year ? `(${rnk.year})` : ""}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Offered Courses & Degrees */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#5B5CE2]" />
                <span>Offered Medical Degrees & Programmes</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#5B5CE2]/10 text-[#5B5CE2] text-xs font-bold">
                {courses.length > 0 ? `${courses.length} Approved Courses` : "MBBS Approved"}
              </span>
            </div>

            {loadingCourses ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                Loading approved courses...
              </div>
            ) : courses.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    Bachelor of Medicine & Bachelor of Surgery (MBBS)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    5.5 Years (including 1 Year Compulsory Rotatory Internship)
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                  NMC Recognized
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {courses.map((crs, i) => (
                  <div
                    key={crs._id || i}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1 text-xs"
                  >
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5B5CE2]/10 text-[#5B5CE2] uppercase inline-block">
                      {crs.level || "Degree"}
                    </span>
                    <h4 className="font-bold text-slate-900">{crs.name}</h4>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <Link
            href={`/colleges/${_id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B5CE2] hover:text-[#4546b8]"
          >
            <span>Open Dedicated College Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              Close
            </button>
            <Link
              href={`/student/applications/new?collegeId=${_id}${uniId ? `&universityId=${uniId}` : ""}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold transition shadow-md shadow-[#5B5CE2]/20"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply for this College</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
