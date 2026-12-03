"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import EmptyState from "@/components/common/EmptyState";
import { useCompare } from "@/context/CompareContext";
import { getColleges, getCollegeById, getCollegeCourses } from "@/lib/api";
import {
  Scale,
  ArrowLeft,
  Trash2,
  Plus,
  X,
  Search,
  CheckCircle2,
  Building2,
  GraduationCap,
  Sparkles,
  MapPin,
  Calendar,
  Layers,
  Award,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  FileCheck,
  HelpCircle,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

function CollegeCompareContent() {
  const router = useRouter();
  const {
    selectedColleges,
    selectedIds,
    count,
    removeCollege,
    addCollege,
    clearAll,
    isLoaded,
  } = useCompare();

  // Full detailed college data fetched from API
  const [detailedColleges, setDetailedColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter / Display modes
  const [viewFilter, setViewFilter] = useState("all"); // 'all' or 'different'
  const [highlightDifferences, setHighlightDifferences] = useState(true);

  // Add more colleges modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [allCatalogColleges, setAllCatalogColleges] = useState([]);
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  // 1. Fetch deep details and courses for each selected college
  useEffect(() => {
    if (!isLoaded) return;
    if (selectedColleges.length === 0) {
      setDetailedColleges([]);
      setLoading(false);
      return;
    }

    const loadDeepDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const fetchPromises = selectedColleges.map(async (item) => {
          const colId = typeof item === "object" ? item._id || item.id : item;
          try {
            const [resDetails, resCourses] = await Promise.all([
              getCollegeById(colId).catch(() => null),
              getCollegeCourses(colId).catch(() => ({ data: { data: [] } })),
            ]);

            const baseData =
              resDetails?.data?.data ||
              (typeof item === "object" ? item : { _id: colId, name: "College" });

            const coursesData = Array.isArray(resCourses?.data?.data)
              ? resCourses.data.data
              : [];

            return {
              ...baseData,
              _id: colId,
              courses: coursesData,
              coursesCount: coursesData.length || baseData.coursesCount || 0,
            };
          } catch (itemErr) {
            console.error(`Failed to load details for college ${colId}:`, itemErr);
            return typeof item === "object" ? item : { _id: colId, name: "College" };
          }
        });

        const results = await Promise.all(fetchPromises);
        setDetailedColleges(results);
      } catch (err) {
        console.error("Comparison load error:", err);
        setError("Failed to load side-by-side comparison details.");
      } finally {
        setLoading(false);
      }
    };

    loadDeepDetails();
  }, [selectedColleges, isLoaded]);

  // 2. Fetch full catalog for the "Add More Colleges" modal
  const openAddModal = async () => {
    setIsAddModalOpen(true);
    if (allCatalogColleges.length === 0) {
      try {
        setModalLoading(true);
        const res = await getColleges();
        if (res.data?.success && Array.isArray(res.data.data)) {
          setAllCatalogColleges(res.data.data);
        }
      } catch (err) {
        console.error("Error loading colleges catalog for modal:", err);
      } finally {
        setModalLoading(false);
      }
    }
  };

  // Filtered colleges for modal search
  const filteredModalColleges = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    if (!q) return allCatalogColleges;
    return allCatalogColleges.filter((c) => {
      const city = c.location?.city || c.city || "";
      const state = c.location?.state || c.state || "";
      return (
        c.name?.toLowerCase().includes(q) ||
        city.toLowerCase().includes(q) ||
        state.toLowerCase().includes(q) ||
        c.collegeType?.toLowerCase().includes(q)
      );
    });
  }, [allCatalogColleges, modalSearch]);

  // 3. Comparison Insights (Section 8: Best College Indicator)
  const insights = useMemo(() => {
    if (!detailedColleges || detailedColleges.length < 2) return null;

    const list = [];

    // Criteria 1: Oldest Established Institution
    const collegesWithYear = detailedColleges.filter((c) => c.establishedYear && c.establishedYear > 1800);
    if (collegesWithYear.length > 0) {
      const oldest = [...collegesWithYear].sort((a, b) => a.establishedYear - b.establishedYear)[0];
      list.push({
        title: "Oldest Established Heritage",
        highlight: oldest.name,
        collegeId: oldest._id,
        explanation: `Established in ${oldest.establishedYear}, this college holds the longest academic medical legacy among the selected institutions.`,
      });
    }

    // Criteria 2: Most Available Degree Programs
    const sortedByCourses = [...detailedColleges].sort(
      (a, b) => (b.coursesCount || b.courses?.length || 0) - (a.coursesCount || a.courses?.length || 0)
    );
    if (sortedByCourses.length > 0 && (sortedByCourses[0].coursesCount || 0) > 0) {
      const topCourses = sortedByCourses[0];
      list.push({
        title: "Broadest Academic Scope",
        highlight: topCourses.name,
        collegeId: topCourses._id,
        explanation: `Offers ${topCourses.coursesCount || topCourses.courses?.length} approved degree specializations, providing the highest course variety among selected options.`,
      });
    }

    // Criteria 3: Directorate Verification Status
    const verifiedColleges = detailedColleges.filter((c) => c.isVerified);
    if (verifiedColleges.length > 0) {
      list.push({
        title: "Central Directorate Verified",
        highlight: `${verifiedColleges.length} of ${detailedColleges.length} Colleges`,
        explanation: `${verifiedColleges.map((c) => c.name).join(", ")} possess authenticated academic dossiers with official central counselling credentials.`,
      });
    }

    // Criteria 4: Governance / College Types
    const govCount = detailedColleges.filter((c) => c.collegeType === "government").length;
    if (govCount > 0) {
      list.push({
        title: "Government Institution Quota",
        highlight: `${govCount} Government ${govCount === 1 ? "College" : "Colleges"}`,
        explanation: `Government institutions offer heavily subsidized state/central quota fee structures for eligible NEET merit candidates.`,
      });
    }

    return list;
  }, [detailedColleges]);

  // 4. Comparison Parameters Matrix Definitions
  // Each category has rows with a label, key/extractor, and difference evaluator
  const comparisonSections = useMemo(() => {
    return [
      {
        category: "A. Basic Institutional Profile",
        rows: [
          {
            label: "College Name",
            getValue: (c) => c.name || "Not Available",
          },
          {
            label: "College Type",
            getValue: (c) => {
              if (!c.collegeType) return "Not Available";
              return c.collegeType.charAt(0).toUpperCase() + c.collegeType.slice(1);
            },
          },
          {
            label: "Governance / Ownership",
            getValue: (c) => c.ownership || "Not Available",
          },
          {
            label: "Established Year",
            getValue: (c) => (c.establishedYear ? `Est. ${c.establishedYear}` : "Not Available"),
          },
          {
            label: "Directorate Verification",
            getValue: (c) => (c.isVerified ? "Verified Directorate Institution" : "Verification Pending"),
            renderCell: (c) =>
              c.isVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Pending</span>
                </span>
              ),
          },
          {
            label: "Campus City",
            getValue: (c) => c.location?.city || c.city || "Not Available",
          },
          {
            label: "State / UT",
            getValue: (c) => c.location?.state || c.state || "Not Available",
          },
          {
            label: "Country",
            getValue: (c) => c.location?.country || c.country || "India",
          },
          {
            label: "Postal Code",
            getValue: (c) => c.location?.pincode || c.pincode || "Not Available",
          },
        ],
      },
      {
        category: "B. Academic Degrees & Curricula",
        rows: [
          {
            label: "Available Degrees Count",
            getValue: (c) => {
              const count = c.coursesCount || c.courses?.length || 0;
              return count > 0 ? `${count} Approved Degrees` : "Not Available";
            },
          },
          {
            label: "Offered Medical Programs",
            getValue: (c) => {
              if (!c.courses || c.courses.length === 0) return "Not Available";
              return c.courses.map((cr) => cr.name).join(", ");
            },
            renderCell: (c) => {
              if (!c.courses || c.courses.length === 0) {
                return <span className="text-slate-400 italic">Not Available</span>;
              }
              return (
                <div className="flex flex-wrap gap-1">
                  {c.courses.map((cr) => (
                    <span
                      key={cr._id}
                      className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold"
                    >
                      {cr.name}
                    </span>
                  ))}
                </div>
              );
            },
          },
          {
            label: "Academic Streams",
            getValue: (c) => {
              if (!c.courses || c.courses.length === 0) return "Medical Sciences";
              const streams = Array.from(
                new Set(c.courses.map((cr) => cr.stream?.name || cr.streamName).filter(Boolean))
              );
              return streams.length > 0 ? streams.join(", ") : "Medical Sciences";
            },
          },
          {
            label: "Curriculum Duration",
            getValue: (c) => {
              if (!c.courses || c.courses.length === 0) return "5.5 Years (MBBS) / 3 Years (MD/MS)";
              const durations = Array.from(
                new Set(
                  c.courses
                    .map((cr) =>
                      cr.durationText ||
                      (cr.duration?.value ? `${cr.duration.value} ${cr.duration.unit || "Years"}` : null)
                    )
                    .filter(Boolean)
                )
              );
              return durations.length > 0 ? durations.join(", ") : "5.5 Years";
            },
          },
          {
            label: "Qualifying Eligibility",
            getValue: (c) => {
              if (!c.courses || c.courses.length === 0)
                return "10+2 with PCB, minimum 50% aggregate marks";
              const firstEligible = c.courses.find(
                (cr) => cr.eligibility?.requiredQualification || cr.eligibility?.minimumPercentage
              );
              if (firstEligible) {
                const pct = firstEligible.eligibility.minimumPercentage || 50;
                const qual = firstEligible.eligibility.requiredQualification || "10+2 with PCB";
                return `${qual} (Min. ${pct}% aggregate)`;
              }
              return "10+2 with PCB, min. 50% aggregate";
            },
          },
        ],
      },
      {
        category: "C. Admission Information & Central Process",
        rows: [
          {
            label: "Entrance Exam Required",
            getValue: () => "NEET-UG / NEET-PG (Conducted by NTA)",
          },
          {
            label: "Counselling Allocation Pool",
            getValue: () => "All India Quota (15%) + State Counselling Quota (85%)",
          },
          {
            label: "Admissions Academic Cycle",
            getValue: () => "Active Central Cycle (AY 2026–27)",
          },
          {
            label: "Choice Filling & Seat Matrix",
            getValue: () => "Available through Official Directorate Candidate Desk",
          },
        ],
      },
      {
        category: "D. Infrastructure and Campus Facilities",
        rows: [
          {
            label: "Clinical Hospital Facility",
            getValue: (c) => {
              const desc = (c.description || "").toLowerCase();
              if (desc.includes("hospital") || desc.includes("clinical") || desc.includes("patient") || desc.includes("bed")) {
                return "Available (Associated Teaching Hospital)";
              }
              return c.collegeType === "government"
                ? "Available (Teaching Hospital Attached)"
                : "Not Available";
            },
          },
          {
            label: "Central Medical Library",
            getValue: (c) => {
              const desc = (c.description || "").toLowerCase();
              if (desc.includes("library") || desc.includes("reading room")) {
                return "Available";
              }
              return "Not Available";
            },
          },
          {
            label: "Hostel Accommodations",
            getValue: (c) => {
              const desc = (c.description || "").toLowerCase();
              if (desc.includes("hostel") || desc.includes("residence")) {
                return "Available";
              }
              return "Not Available";
            },
          },
          {
            label: "Diagnostic Laboratories",
            getValue: (c) => {
              const desc = (c.description || "").toLowerCase();
              if (desc.includes("lab") || desc.includes("pathology") || desc.includes("anatomy")) {
                return "Available";
              }
              return "Not Available";
            },
          },
          {
            label: "Sports & Amenities",
            getValue: (c) => {
              const desc = (c.description || "").toLowerCase();
              if (desc.includes("sports") || desc.includes("campus") || desc.includes("gym")) {
                return "Available";
              }
              return "Not Available";
            },
          },
        ],
      },
      {
        category: "E. Fees & Financial Information",
        rows: [
          {
            label: "Annual Tuition Fees",
            getValue: (c) => {
              if (c.tuitionFees) return `${c.tuitionFees} INR / Year`;
              return "Not Available";
            },
          },
          {
            label: "Hostel & Accommodation Fees",
            getValue: (c) => {
              if (c.hostelFees) return `${c.hostelFees} INR / Year`;
              return "Not Available";
            },
          },
          {
            label: "Other Institutional Charges",
            getValue: (c) => {
              if (c.otherCharges) return `${c.otherCharges} INR`;
              return "Not Available";
            },
          },
          {
            label: "Total Estimated Annual Fees",
            getValue: (c) => {
              if (c.totalFees) return `${c.totalFees} INR / Year`;
              return "Not Available";
            },
          },
          {
            label: "Fee Currency & Verification Period",
            getValue: () => "INR (Indian Rupee) — Payable Annually during Allotment Reporting",
          },
        ],
      },
      {
        category: "F. Recognition & Accreditation",
        rows: [
          {
            label: "Statutory NMC Recognition",
            getValue: () => "Recognized under National Medical Commission (NMC)",
          },
          {
            label: "University Affiliation",
            getValue: (c) => {
              const uName = c.university?.name || c.universityName;
              return uName || "Affiliated Medical University";
            },
          },
          {
            label: "Accreditation & NAAC Grade",
            getValue: (c) => {
              if (Array.isArray(c.accreditation) && c.accreditation.length > 0) {
                return c.accreditation.map((a) => `${a.name} ${a.grade ? `(${a.grade})` : ""}`).join(", ");
              }
              return "Not Available";
            },
          },
          {
            label: "NIRF / Institutional Ranking",
            getValue: (c) => {
              if (Array.isArray(c.ranking) && c.ranking.length > 0) {
                return c.ranking.map((r) => `Rank #${r.rank} (${r.organization})`).join(", ");
              }
              return "Not Available";
            },
          },
        ],
      },
      {
        category: "G. Contact Information & Official Portals",
        rows: [
          {
            label: "Campus Address",
            getValue: (c) => {
              const loc = c.location || {};
              const parts = [loc.address || c.address, loc.city || c.city, loc.state || c.state].filter(Boolean);
              return parts.length > 0 ? parts.join(", ") : "Not Available";
            },
          },
          {
            label: "Official Email",
            getValue: (c) => c.contact?.email || c.email || "Not Available",
            renderCell: (c) => {
              const em = c.contact?.email || c.email;
              if (!em) return <span className="text-slate-400">Not Available</span>;
              return (
                <a href={`mailto:${em}`} className="text-indigo-600 hover:underline flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{em}</span>
                </a>
              );
            },
          },
          {
            label: "Helpdesk Phone",
            getValue: (c) => c.contact?.phone || c.phone || "Not Available",
            renderCell: (c) => {
              const ph = c.contact?.phone || c.phone;
              if (!ph) return <span className="text-slate-400">Not Available</span>;
              return (
                <a href={`tel:${ph}`} className="text-slate-700 hover:text-indigo-600 flex items-center gap-1 font-mono">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span>{ph}</span>
                </a>
              );
            },
          },
          {
            label: "Official Website",
            getValue: (c) => c.website || "Not Available",
            renderCell: (c) => {
              if (!c.website) return <span className="text-slate-400">Not Available</span>;
              const href = c.website.startsWith("http") ? c.website : `https://${c.website}`;
              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-semibold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Visit Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              );
            },
          },
        ],
      },
    ];
  }, []);

  // Helper to check if a row differs across selected colleges
  const isRowDifferent = (row) => {
    if (!detailedColleges || detailedColleges.length < 2) return false;
    const firstVal = String(row.getValue(detailedColleges[0])).trim().toLowerCase();
    return detailedColleges.some((c) => String(row.getValue(c)).trim().toLowerCase() !== firstVal);
  };

  // If 0 colleges are selected, display friendly empty state
  if (isLoaded && selectedColleges.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-10 sm:p-16 text-center max-w-2xl mx-auto my-12 shadow-xs space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
          <Scale className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            No Medical Colleges Selected
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Select any number of medical colleges from our central directory (2, 3, 5, 10 or more)
            to compare degree specializations, admission parameters, and facilities side by side.
          </p>
        </div>
        <div className="pt-3">
          <Link
            href="/colleges"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Building2 className="w-4 h-4" />
            <span>Browse Medical Colleges</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Header & Breadcrumbs Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
              <Link href="/" className="hover:text-indigo-600 transition">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/colleges" className="hover:text-indigo-600 transition">
                Medical Colleges
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-bold text-slate-900">Compare Matrix</span>
            </nav>

            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                {detailedColleges.length} {detailedColleges.length === 1 ? "College" : "Colleges"} in Comparison
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Medical College Comparison Matrix
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
              Side-by-side analysis of academic curricula, admission eligibility, campus facilities,
              and directorate accreditations. Select any number of institutions for multi-dimensional comparison.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add More Colleges</span>
            </button>

            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 border border-slate-200 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All</span>
            </button>

            <Link
              href="/colleges"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-600" />
              <span>Back to Colleges</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Interactive Difference Controls (Section 7: Highlight Differences) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2">
            View Filter:
          </span>
          <button
            type="button"
            onClick={() => setViewFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              viewFilter === "all"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Show All Details
          </button>
          <button
            type="button"
            onClick={() => setViewFilter("different")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              viewFilter === "different"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Show Only Different Details
          </button>
        </div>

        {/* Highlight Differences Switch */}
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={highlightDifferences}
            onChange={(e) => setHighlightDifferences(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 accent-indigo-600 cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-700">
            Highlight Different Values Across Colleges
          </span>
        </label>
      </div>

      {/* 3. College Comparison Insights (Section 8: Best College Indicator) */}
      {insights && insights.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-800/60 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight">
                College Comparison Insights
              </h2>
              <p className="text-xs text-indigo-200">
                Data-driven objective highlights based strictly on authoritative database records.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {insights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl p-4 space-y-2 backdrop-blur-xs transition"
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 block">
                  {item.title}
                </span>
                <p className="text-sm font-bold text-white line-clamp-1">{item.highlight}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{item.explanation}</p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-indigo-300/80 pt-1 border-t border-white/10">
            * Note: Insights summarize actual recorded metrics. Candidates should evaluate their domicile, NEET percentile, and individual quota preferences.
          </p>
        </div>
      )}

      {/* 4. Side-by-Side Comparison Table (Section 4, 5, 6) */}
      {loading ? (
        <Loading message="Loading side-by-side comparison data..." />
      ) : error ? (
        <ErrorMessage title="Comparison Error" message={error} onRetry={() => window.location.reload()} />
      ) : detailedColleges.length === 0 ? (
        <EmptyState title="No Colleges to Compare" message="Select colleges to begin." />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          {/* Horizontal scroll container with sticky parameter column */}
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full border-collapse text-left">
              {/* Table Column Headers */}
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/90">
                  {/* Sticky First Column Header */}
                  <th
                    scope="col"
                    className="sticky left-0 bg-slate-50 z-20 py-5 px-5 sm:px-6 text-xs font-black uppercase tracking-wider text-slate-500 border-r border-slate-200/90 min-w-[200px] sm:min-w-[240px] shadow-xs"
                  >
                    Comparison Parameter
                  </th>

                  {/* College Columns */}
                  {detailedColleges.map((col) => {
                    const colId = col._id;
                    return (
                      <th
                        key={colId}
                        scope="col"
                        className="py-5 px-5 min-w-[260px] sm:min-w-[300px] max-w-[320px] align-top border-r border-slate-200/90 last:border-r-0"
                      >
                        <div className="flex flex-col justify-between h-full space-y-4">
                          <div className="space-y-3">
                            {/* Logo & Remove Action */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden text-indigo-600 font-black text-xl shadow-xs">
                                {col.logo ? (
                                  <img
                                    src={col.logo}
                                    alt=""
                                    className="w-full h-full object-contain p-1"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <span>🏥</span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => removeCollege(colId)}
                                title="Remove from Compare"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                                <span className="hidden sm:inline">Remove</span>
                              </button>
                            </div>

                            {/* College Name & Badges */}
                            <div>
                              <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-tight">
                                {col.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  {col.collegeType || "Medical"}
                                </span>
                                {col.isVerified && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Verified</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Action Button: View College Details */}
                          <div className="pt-2">
                            <Link
                              href={`/colleges/${colId}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View College Details</span>
                            </Link>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* Table Body Categorized Sections */}
              <tbody className="divide-y divide-slate-200/90 text-xs text-slate-800">
                {comparisonSections.map((section, sIdx) => {
                  // Filter rows based on viewFilter ('all' or 'different')
                  const visibleRows = section.rows.filter((row) => {
                    if (viewFilter === "different") {
                      return isRowDifferent(row);
                    }
                    return true;
                  });

                  if (visibleRows.length === 0) return null;

                  return (
                    <React.Fragment key={sIdx}>
                      {/* Section Category Header Row */}
                      <tr className="bg-slate-100/90 border-t border-b border-slate-200">
                        <td
                          colSpan={detailedColleges.length + 1}
                          className="py-3 px-5 sm:px-6 font-extrabold text-slate-900 uppercase tracking-wider text-xs bg-slate-100"
                        >
                          {section.category}
                        </td>
                      </tr>

                      {/* Section Parameter Rows */}
                      {visibleRows.map((row, rIdx) => {
                        const differs = isRowDifferent(row);
                        const isHighlighted = highlightDifferences && differs;

                        return (
                          <tr
                            key={rIdx}
                            className={`transition hover:bg-slate-50/80 ${
                              isHighlighted ? "bg-amber-50/40" : ""
                            }`}
                          >
                            {/* Sticky Parameter Label Cell */}
                            <td
                              className={`sticky left-0 z-10 py-3.5 px-5 sm:px-6 font-bold text-slate-900 border-r border-slate-200 shadow-xs ${
                                isHighlighted ? "bg-amber-50/90 text-amber-950" : "bg-white"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span>{row.label}</span>
                                {isHighlighted && (
                                  <span
                                    title="Values differ across selected colleges"
                                    className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"
                                  />
                                )}
                              </div>
                            </td>

                            {/* College Value Cells */}
                            {detailedColleges.map((col) => {
                              const cellContent = row.renderCell
                                ? row.renderCell(col)
                                : row.getValue(col);

                              const rawVal = row.getValue(col);
                              const isUnavailable =
                                rawVal === "Not Available" ||
                                rawVal === "Not Provided" ||
                                !rawVal;

                              return (
                                <td
                                  key={col._id}
                                  className={`py-3.5 px-5 border-r border-slate-200 last:border-r-0 leading-relaxed align-top ${
                                    isUnavailable ? "text-slate-400 italic" : "text-slate-700"
                                  }`}
                                >
                                  {cellContent}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Add More Colleges Modal Dialog (Section 10) */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Add Medical Colleges to Comparison
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Search and select any institution to include in this comparison matrix.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Search Bar */}
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search colleges by name, city, or state..."
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Modal Colleges List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
              {modalLoading ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Loading medical colleges directory...
                </div>
              ) : filteredModalColleges.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No matching colleges found.
                </div>
              ) : (
                filteredModalColleges.map((col) => {
                  const isAlreadySelected = selectedIds.some((id) => String(id) === String(col._id));
                  const city = col.location?.city || col.city;
                  const state = col.location?.state || col.state;
                  const loc = [city, state].filter(Boolean).join(", ");

                  return (
                    <div
                      key={col._id}
                      className="p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 transition flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200">
                            {col.collegeType || "Medical"}
                          </span>
                          {col.isVerified && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                              Verified
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {col.name}
                        </h4>
                        {loc && (
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{loc}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isAlreadySelected}
                        onClick={() => {
                          addCollege(col);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                          isAlreadySelected
                            ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs"
                        }`}
                      >
                        {isAlreadySelected ? "Added" : "+ Add"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                {selectedColleges.length} {selectedColleges.length === 1 ? "College" : "Colleges"} currently in comparison
              </span>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollegeComparePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Suspense fallback={<div className="h-20 bg-white border-b border-[#DCE4F0]" />}>
        <Navbar />
      </Suspense>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<Loading message="Initializing comparison matrix..." fullScreen />}>
          <CollegeCompareContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
