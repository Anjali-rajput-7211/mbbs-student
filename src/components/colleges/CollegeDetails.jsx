"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  ArrowLeft,
  Sparkles,
  Award,
  Star,
  ExternalLink,
  ShieldCheck,
  BookOpen,
  ChevronRight,
  Clock,
  CheckCircle2,
  FileCheck,
} from "lucide-react";
import { getCollegeById, getCollegeCourses } from "@/lib/api";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import EmptyState from "@/components/common/EmptyState";

/**
 * CollegeDetails Component
 * Complete detail view for a single medical college including overview, university affiliation, and offered courses
 */
export default function CollegeDetails({ id }) {
  const router = useRouter();

  const [college, setCollege] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const [resCol, resCourse] = await Promise.all([
          getCollegeById(id),
          getCollegeCourses(id).catch(() => ({ data: { data: [] } })),
        ]);

        if (resCol.data && resCol.data.success && resCol.data.data) {
          setCollege(resCol.data.data);
        } else {
          setError("Medical college not found or has been unlisted.");
        }

        if (resCourse.data && resCourse.data.success && Array.isArray(resCourse.data.data)) {
          setCourses(resCourse.data.data);
        }
      } catch (err) {
        console.error("Fetch college details error:", err);
        if (err.response?.status === 404) {
          setError("Medical college not found in the directory.");
        } else {
          setError(
            err.response?.data?.message || err.message || "Failed to load college details."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) {
    return <Loading message="Loading college details..." fullScreen />;
  }

  if (error || !college) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <GraduationCap className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {error || "College Not Found"}
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          The requested medical college does not exist or may have been unlisted from the central counselling directory.
        </p>
        <div className="pt-2">
          <Link
            href="/colleges"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-600/25 hover:bg-indigo-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Medical Colleges</span>
          </Link>
        </div>
      </div>
    );
  }

  const location = college.location || {};
  const locationParts = [
    location.address || college.address,
    location.city || college.city,
    location.state || college.state,
    location.country || college.country || "India",
    location.pincode || college.pincode ? `PIN - ${location.pincode || college.pincode}` : null,
  ].filter(Boolean);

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

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation & Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-indigo-600 transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/colleges" className="hover:text-indigo-600 transition">
            Medical Colleges
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-900 truncate max-w-[200px] sm:max-w-xs">
            {college.name}
          </span>
        </nav>

        <Link
          href="/colleges"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition shadow-xs self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-indigo-600" />
          <span>Back to Medical Colleges</span>
        </Link>
      </div>

      {/* College Campus Photo Hero Banner */}
      <div className="relative h-48 sm:h-64 rounded-3xl overflow-hidden border border-[#93e4c1]/50 shadow-md">
        <img
          src={college.campusImage || "/images/medical_campus_1.jpg"}
          alt={`${college.name} Medical Campus`}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = "/images/medical_campus_1.jpg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101A33]/85 via-[#101A33]/25 to-transparent flex items-end p-6">
          <div className="text-white space-y-1.5">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#3baea0] text-white">
              NMC Accredited Medical Institution
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-sm">
              {college.name}
            </h1>
          </div>
        </div>
      </div>

      {/* College Overview Hero Card */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            {/* Logo */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden text-indigo-600 font-black text-xl shadow-xs">
              {college.logo ? (
                <img
                  src={college.logo}
                  alt={college.name}
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <GraduationCap className="w-10 h-10 text-indigo-600" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getTypeBadgeClass(
                    college.collegeType
                  )}`}
                >
                  {college.collegeType || "Medical College"}
                </span>

                {college.ownership && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {college.ownership}
                  </span>
                )}

                {college.isVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>NMC Verified</span>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                {college.name}
              </h1>

              {college.code && (
                <p className="text-xs font-medium text-slate-500">
                  Institution Code:{" "}
                  <span className="font-mono font-bold text-slate-900">#{college.code}</span>
                </p>
              )}
            </div>
          </div>

          {/* Apply Button & Established Year */}
          <div className="flex sm:flex-row md:flex-col gap-3 shrink-0 items-start md:items-end">
            <Link
              href={`/student/applications/new?collegeId=${college._id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply for Counselling</span>
            </Link>

            {college.establishedYear && (
              <span className="text-xs font-semibold text-slate-500">
                Established in {college.establishedYear}
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {college.description && (
          <div className="pt-6 border-t border-slate-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Overview & Clinical Infrastructure
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {college.description}
            </p>
          </div>
        )}

        {/* Details Grid: Location, Contact & Web, Accreditations */}
        <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Location */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <span>Campus Address</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {locationParts.length > 0
                ? locationParts.join(", ")
                : "Address listed in official state counselling catalog."}
            </p>
          </div>

          {/* Contact & Web */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Globe className="w-4 h-4 text-indigo-600" />
              <span>Contact & Online</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-500">
              {college.website ? (
                <div className="flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={
                      college.website.startsWith("http")
                        ? college.website
                        : `https://${college.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 font-semibold hover:underline truncate"
                  >
                    {college.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              ) : null}

              {college.contact?.email || college.email ? (
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${college.contact?.email || college.email}`}
                    className="hover:text-indigo-600 truncate font-mono text-[11px]"
                  >
                    {college.contact?.email || college.email}
                  </a>
                </div>
              ) : null}

              {college.contact?.phone || college.phone ? (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-[11px]">{college.contact?.phone || college.phone}</span>
                </div>
              ) : null}

              {!college.website &&
                !college.contact?.email &&
                !college.email &&
                !college.contact?.phone &&
                !college.phone && (
                  <p className="text-xs text-slate-400">Contact details listed via official directory.</p>
                )}
            </div>
          </div>

          {/* Accreditations, Rankings & Ratings */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Award className="w-4 h-4 text-indigo-600" />
              <span>Accreditation & Recognition</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {college.accreditation && college.accreditation.length > 0 ? (
                college.accreditation.map((acc, i) => (
                  <span
                    key={i}
                    className="inline-block mr-1.5 mb-1 px-2.5 py-0.5 bg-slate-50 border border-slate-200 rounded-full text-[11px] font-semibold text-slate-700"
                  >
                    {acc.name} {acc.grade ? `(${acc.grade})` : ""}
                  </span>
                ))
              ) : null}

              {college.ranking && college.ranking.length > 0 ? (
                college.ranking.map((rnk, i) => (
                  <span
                    key={`rank-${i}`}
                    className="inline-block mr-1.5 mb-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 rounded-full text-[11px] font-semibold text-amber-800"
                  >
                    Rank #{rnk.rank} - {rnk.organization}
                  </span>
                ))
              ) : null}

              {(!college.accreditation || college.accreditation.length === 0) &&
                (!college.ranking || college.ranking.length === 0) && (
                  <p className="text-xs text-slate-400">
                    Approved under National Medical Commission (NMC) regulations.
                  </p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Available Courses & Academic Degrees Section */}
      <div className="space-y-4 pt-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-indigo-600">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Available Degrees & Medical Courses
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Approved clinical curricula and academic intake offered at this institution.
              </p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 text-xs font-black font-mono-numbers">
            {courses.length} Programs
          </span>
        </div>

        {courses.length === 0 ? (
          <EmptyState
            title="No Course Records Found"
            message="Specific course curriculum details are being synchronized with the state counselling database."
            icon={BookOpen}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const streamName =
                course.stream?.name || course.streamName || "Medical Sciences";
              const degreeName =
                course.degree?.name || course.degree?.level || course.degreeLevel || "Undergraduate";
              const durationStr =
                course.durationText ||
                (course.duration?.value
                  ? `${course.duration.value} ${course.duration.unit || "Years"}`
                  : "5.5 Years");

              return (
                <div
                  key={course._id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-indigo-400 hover:shadow-md transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        {streamName}
                      </span>
                      {course.code && (
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          #{course.code}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {course.name}
                      </h3>
                      <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                        {degreeName}
                      </p>
                    </div>

                    {course.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    )}

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>Duration: <strong className="text-slate-900 font-mono-numbers">{durationStr}</strong></span>
                      </div>

                      {course.eligibility?.minimumPercentage && (
                        <div className="flex items-center gap-1.5">
                          <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Eligibility:{" "}
                            <strong className="text-slate-900 font-mono-numbers">
                              {course.eligibility.minimumPercentage}% min marks
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <Link
                      href={`/colleges/${college._id}/courses/${course._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                    >
                      <span>Curriculum</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/student/applications/new?collegeId=${college._id}&courseId=${course._id}`}
                      className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Apply</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
