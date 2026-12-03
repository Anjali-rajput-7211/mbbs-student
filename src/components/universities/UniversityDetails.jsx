"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  MapPin,
  Globe,
  Phone,
  Mail,
  ArrowLeft,
  GraduationCap,
  ChevronRight,
  ShieldCheck,
  Award,
  ExternalLink,
  Calendar,
  Search,
  SearchX,
  CheckCircle2,
} from "lucide-react";
import { getUniversityById, getUniversityColleges } from "@/lib/api";
import ViewToggle from "@/components/common/ViewToggle";
import Pagination from "@/components/common/Pagination";
import Loading from "@/components/common/Loading";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import CollegeCard from "@/components/colleges/CollegeCard";
import CollegeTable from "@/components/colleges/CollegeTable";

/**
 * UniversityDetails Component
 * Complete detail view for a single university, including affiliated colleges with card/table view toggle
 */
export default function UniversityDetails({ id }) {
  const router = useRouter();

  const [university, setUniversity] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Affiliated colleges controls
  const [collegesView, setCollegesView] = useState("card");
  const [collegeSearch, setCollegeSearch] = useState("");
  const [collegePage, setCollegePage] = useState(1);
  const collegePageSize = 9;

  useEffect(() => {
    if (!id) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const [resUni, resCol] = await Promise.all([
          getUniversityById(id),
          getUniversityColleges(id).catch(() => ({ data: { data: [] } })),
        ]);

        if (resUni.data && resUni.data.success && resUni.data.data) {
          const uniData = resUni.data.data;
          setUniversity(uniData);

          // Affiliated colleges from response
          if (resCol.data && resCol.data.success && Array.isArray(resCol.data.data)) {
            setColleges(resCol.data.data);
          } else if (uniData.affiliatedColleges && Array.isArray(uniData.affiliatedColleges)) {
            setColleges(uniData.affiliatedColleges);
          } else if (uniData.colleges && Array.isArray(uniData.colleges)) {
            setColleges(uniData.colleges);
          }
        } else {
          setError("University not found or has been deactivated.");
        }
      } catch (err) {
        console.error("Fetch university details error:", err);
        if (err.response?.status === 404) {
          setError("University not found in the directory.");
        } else {
          setError(err.response?.data?.message || err.message || "Failed to load university details.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // Filter affiliated colleges by search term
  const filteredColleges = useMemo(() => {
    const q = collegeSearch.trim().toLowerCase();
    if (!q) return colleges;

    return colleges.filter((c) => {
      return (
        c.name?.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q) ||
        c.location?.city?.toLowerCase().includes(q) ||
        c.location?.state?.toLowerCase().includes(q) ||
        c.collegeType?.toLowerCase().includes(q)
      );
    });
  }, [colleges, collegeSearch]);

  // Paginated affiliated colleges
  const totalCollegeItems = filteredColleges.length;
  const totalCollegePages = Math.ceil(totalCollegeItems / collegePageSize) || 1;
  const paginatedColleges = useMemo(() => {
    const start = (collegePage - 1) * collegePageSize;
    return filteredColleges.slice(start, start + collegePageSize);
  }, [filteredColleges, collegePage, collegePageSize]);

  if (loading) {
    return <Loading message="Loading university details..." fullScreen />;
  }

  if (error || !university) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE4F0] p-10 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <Building2 className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-[#111A33]">
          {error || "University Not Found"}
        </h2>
        <p className="text-xs text-[#8491A7] max-w-sm mx-auto">
          The requested university does not exist or may have been unlisted from the central counselling directory.
        </p>
        <div className="pt-2">
          <Link
            href="/universities"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold shadow-xs hover:bg-[#4a4bc9] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Universities</span>
          </Link>
        </div>
      </div>
    );
  }

  const location = university.location || {};
  const locationParts = [
    location.address,
    location.city,
    location.state,
    location.country || "India",
    location.pincode ? `PIN - ${location.pincode}` : null,
  ].filter(Boolean);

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

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation & Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#8491A7]">
          <Link href="/" className="hover:text-[#5B5CE2] transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/universities" className="hover:text-[#5B5CE2] transition">
            Universities
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#111A33] truncate max-w-[200px] sm:max-w-xs">
            {university.name}
          </span>
        </nav>

        <Link
          href="/universities"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#DCE4F0] bg-white hover:bg-[#F5F8FC] text-xs font-bold text-[#25334D] transition shadow-xs self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#5B5CE2]" />
          <span>Back to Universities</span>
        </Link>
      </div>

      {/* University Header / Overview Card */}
      <div className="bg-white rounded-2xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            {/* Logo */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#F5F8FC] border border-[#DCE4F0] flex items-center justify-center shrink-0 overflow-hidden text-[#5B5CE2] font-black text-xl shadow-xs">
              {university.logo ? (
                <img
                  src={university.logo}
                  alt={university.name}
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <Building2 className="w-10 h-10 text-[#5B5CE2]" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border ${getTypeBadgeClass(
                    university.type
                  )}`}
                >
                  {university.type} University
                </span>

                {university.isVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Verified Institution</span>
                  </span>
                )}

                {university.status && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      university.status === "active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {university.status}
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#111A33] tracking-tight">
                {university.name}
              </h1>

              {university.shortName && (
                <p className="text-xs font-bold text-[#8491A7]">
                  University Code / Abbr:{" "}
                  <span className="font-mono text-[#111A33]">{university.shortName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex sm:flex-row md:flex-col gap-3 shrink-0">
            <div className="bg-[#F5F8FC] border border-[#DCE4F0] px-4 py-3 rounded-xl min-w-36 text-center">
              <span className="block text-[11px] font-bold text-[#8491A7] uppercase tracking-wider">
                Affiliated Colleges
              </span>
              <span className="text-2xl font-black text-[#5B5CE2]">
                {colleges.length}
              </span>
            </div>

            {university.establishedYear && (
              <div className="bg-[#F5F8FC] border border-[#DCE4F0] px-4 py-3 rounded-xl min-w-36 text-center">
                <span className="block text-[11px] font-bold text-[#8491A7] uppercase tracking-wider">
                  Established Year
                </span>
                <span className="text-base font-bold text-[#111A33]">
                  {university.establishedYear}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {university.description && (
          <div className="mt-6 pt-6 border-t border-[#DCE4F0]/80">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#8491A7] mb-2">
              About the University
            </h2>
            <p className="text-xs sm:text-sm text-[#25334D] leading-relaxed">
              {university.description}
            </p>
          </div>
        )}

        {/* Details Grid: Location, Contact & Web, Accreditations */}
        <div className="mt-6 pt-6 border-t border-[#DCE4F0]/80 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Location */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#111A33]">
              <MapPin className="w-4 h-4 text-[#5B5CE2]" />
              <span>Campus Location</span>
            </div>
            <p className="text-xs text-[#8491A7] leading-relaxed">
              {locationParts.length > 0
                ? locationParts.join(", ")
                : "Location details on file with central admissions board."}
            </p>
          </div>

          {/* Contact & Web */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#111A33]">
              <Globe className="w-4 h-4 text-[#5B5CE2]" />
              <span>Contact & Online</span>
            </div>
            <div className="space-y-1 text-xs text-[#8491A7]">
              {university.website ? (
                <div className="flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={
                      university.website.startsWith("http")
                        ? university.website
                        : `https://${university.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5B5CE2] hover:underline truncate"
                  >
                    {university.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              ) : null}

              {university.contact?.email ? (
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${university.contact.email}`}
                    className="hover:text-[#5B5CE2] truncate"
                  >
                    {university.contact.email}
                  </a>
                </div>
              ) : null}

              {university.contact?.phone ? (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{university.contact.phone}</span>
                </div>
              ) : null}

              {!university.website && !university.contact?.email && !university.contact?.phone && (
                <p className="text-xs text-[#8491A7]">Contact information provided via counselling bulletin.</p>
              )}
            </div>
          </div>

          {/* Accreditations & Recognitions */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#111A33]">
              <Award className="w-4 h-4 text-[#5B5CE2]" />
              <span>Accreditations & Recognitions</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {university.accreditation && university.accreditation.length > 0 ? (
                university.accreditation.map((acc, i) => (
                  <span
                    key={i}
                    className="inline-block mr-1.5 mb-1 px-2 py-0.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded text-[11px] font-semibold text-[#25334D]"
                  >
                    {acc.name} {acc.grade ? `(${acc.grade})` : ""}
                  </span>
                ))
              ) : null}

              {university.recognition && university.recognition.length > 0 ? (
                university.recognition.map((rec, i) => (
                  <span
                    key={`rec-${i}`}
                    className="inline-block mr-1.5 mb-1 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded text-[11px] font-semibold text-blue-700"
                  >
                    Recognized: {rec.name}
                  </span>
                ))
              ) : null}

              {(!university.accreditation || university.accreditation.length === 0) &&
                (!university.recognition || university.recognition.length === 0) && (
                  <p className="text-xs text-[#8491A7]">
                    Standard National Medical Commission (NMC) verification on file.
                  </p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Affiliated Colleges Section */}
      <div className="space-y-4 pt-4">
        <div className="bg-white rounded-2xl border border-[#DCE4F0] p-4 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#5B5CE2]" />
                <h2 className="text-lg sm:text-xl font-black text-[#111A33]">
                  Affiliated Medical Colleges
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#5B5CE2]/10 text-[#5B5CE2] text-xs font-extrabold">
                  {colleges.length}
                </span>
              </div>
              <p className="text-xs text-[#8491A7] mt-1">
                Medical institutions and teaching hospitals affiliated with {university.name}.
              </p>
            </div>

            {/* Affiliated search & ViewToggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-48">
                <Search className="w-3.5 h-3.5 text-[#8491A7] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={collegeSearch}
                  onChange={(e) => {
                    setCollegeSearch(e.target.value);
                    setCollegePage(1);
                  }}
                  placeholder="Filter colleges..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#F5F8FC] border border-[#DCE4F0] focus:border-[#5B5CE2] rounded-xl text-xs font-semibold text-[#111A33] focus:outline-hidden"
                />
              </div>

              <ViewToggle view={collegesView} onViewChange={setCollegesView} />
            </div>
          </div>
        </div>

        {/* Affiliated Colleges List */}
        {colleges.length === 0 ? (
          <EmptyState
            title="No Affiliated Colleges Found"
            message="There are currently no medical colleges affiliated with this university in our directory."
            icon={GraduationCap}
          />
        ) : filteredColleges.length === 0 ? (
          <EmptyState
            title="No Matching Colleges"
            message={`No affiliated colleges match "${collegeSearch}".`}
            icon={SearchX}
            actionText="Clear College Filter"
            onAction={() => {
              setCollegeSearch("");
              setCollegePage(1);
            }}
          />
        ) : (
          <>
            {collegesView === "card" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedColleges.map((col) => (
                  <CollegeCard
                    key={col._id}
                    college={col}
                    onViewDetails={(c) => router.push(`/colleges/${c._id}`)}
                  />
                ))}
              </div>
            ) : (
              <CollegeTable
                colleges={paginatedColleges}
                onViewDetails={(c) => router.push(`/colleges/${c._id}`)}
              />
            )}

            {/* Pagination for affiliated colleges */}
            <Pagination
              currentPage={collegePage}
              totalPages={totalCollegePages}
              onPageChange={setCollegePage}
              pageSize={collegePageSize}
              totalItems={totalCollegeItems}
            />
          </>
        )}
      </div>
    </div>
  );
}
