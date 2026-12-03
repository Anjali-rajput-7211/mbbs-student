"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  Award,
  ChevronRight,
  X,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Layers,
} from "lucide-react";

export default function UniversityDetailsModal({
  university,
  isOpen,
  onClose,
  onSelectCollege,
}) {
  // Prevent body scrolling when modal is open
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

  if (!isOpen || !university) return null;

  const {
    _id,
    name,
    shortName,
    type = "University",
    location = {},
    contact = {},
    website,
    establishedYear,
    description,
    recognition = [],
    accreditation = [],
    isVerified,
    status,
    colleges = [],
    collegesCount = colleges.length,
  } = university;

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
      case "central":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "state":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "deemed":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "private":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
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
                  type
                )}`}
              >
                {type} University
              </span>
              {establishedYear && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 text-xs font-semibold">
                  Estd. {establishedYear}
                </span>
              )}
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified</span>
                </span>
              )}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {name}
              </h2>
              {shortName && (
                <p className="text-sm font-semibold text-indigo-300 mt-0.5">
                  ({shortName})
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span>{locStr}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span className="font-bold text-white">
                  {collegesCount} Affiliated College{collegesCount !== 1 ? "s" : ""}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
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
                  <span className="text-[10px] text-slate-400 block font-normal uppercase">
                    Official Website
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
                  <span className="text-[10px] text-slate-400 block font-normal uppercase">
                    Admission Email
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
                  <span className="text-[10px] text-slate-400 block font-normal uppercase">
                    Helpline / Phone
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
                About the University
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {description}
              </p>
            </div>
          )}

          {/* Location Details */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Campus & Secretariat Location</span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B5CE2] hover:underline"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                {fullAddress || "Address details on record with counselling board."}
              </p>
              {hasCoordinates && (
                <p className="text-[11px] font-mono text-slate-500">
                  Coordinates: {location.coordinates.latitude}° N,{" "}
                  {location.coordinates.longitude}° E
                </p>
              )}
            </div>
          </div>

          {/* Accreditations & Recognitions */}
          {(accreditation?.length > 0 || recognition?.length > 0) && (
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
                        <div>
                          <span className="font-bold text-amber-900 block">
                            {acc.name || "NAAC"}
                          </span>
                          {acc.year && (
                            <span className="text-[10px] text-amber-700">
                              Year: {acc.year}
                            </span>
                          )}
                        </div>
                        {acc.grade && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-200/80 text-amber-900 font-extrabold text-xs">
                            Grade {acc.grade}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {recognition?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Regulatory Recognitions</span>
                  </h3>
                  <div className="space-y-2">
                    {recognition.map((rec, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-emerald-900">
                          {rec.name}
                        </span>
                        {rec.year && (
                          <span className="text-[10px] font-semibold text-emerald-700">
                            Since {rec.year}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Affiliated Medical Colleges (Nested Section) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#5B5CE2]" />
                <span>Affiliated Medical Colleges</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#5B5CE2]/10 text-[#5B5CE2] text-xs font-bold">
                {colleges.length} Participating Colleges
              </span>
            </div>

            {colleges.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                No individual colleges currently linked under this university.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {colleges.map((col) => {
                  const colCity = col.location?.city || col.city || "";
                  const colState = col.location?.state || col.state || "";
                  const colLoc = colCity && colState ? `${colCity}, ${colState}` : colState || "India";

                  return (
                    <div
                      key={col._id}
                      className="p-4 rounded-2xl border border-slate-200 hover:border-[#5B5CE2] bg-white hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">
                            {col.collegeType || "Medical College"}
                          </span>
                          {col.code && (
                            <span className="text-[10px] font-mono text-slate-400">
                              #{col.code}
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                          {col.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{colLoc}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {onSelectCollege ? (
                          <button
                            onClick={() => {
                              onClose();
                              onSelectCollege(col);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-[#5B5CE2] text-[#5B5CE2] hover:text-white text-xs font-bold transition cursor-pointer"
                          >
                            View College
                          </button>
                        ) : (
                          <Link
                            href={`/colleges/${col._id}`}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-[#5B5CE2] text-[#5B5CE2] hover:text-white text-xs font-bold transition"
                          >
                            View College
                          </Link>
                        )}
                        <Link
                          href={`/student/applications/new?collegeId=${col._id}&universityId=${_id}`}
                          className="px-3 py-1.5 rounded-xl bg-[#111A33] hover:bg-[#1f2e57] text-white text-xs font-bold transition"
                        >
                          Apply
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <Link
            href={`/universities/${_id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B5CE2] hover:text-[#4546b8]"
          >
            <span>Open Dedicated University Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
