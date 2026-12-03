"use client";

import React, { useState, useEffect, use } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Unlock,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2,
  Award,
  BookOpen,
  ArrowRight,
  GraduationCap,
  AlertCircle,
  FileText,
  UserCheck,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Printer,
  ChevronRight,
  Crown,
  Layers,
  HelpCircle,
  Loader2,
  Share2,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CounsellingResultsPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const requestId = resolvedParams?.id;

  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [lockedSummary, setLockedSummary] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const getAuthHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("student_token")
        : null;
    return token ? { headers: { Authorization: `Bearer ${token}` } } : { headers: {} };
  };

  const fetchResults = async () => {
    if (!requestId) return;

    try {
      setLoading(true);
      setErrorMsg("");

      const res = await axios.get(
        `${API}/api/counselling-requests/${requestId}/results`,
        getAuthHeaders()
      );

      if (res.data?.success) {
        setIsLocked(false);
        setIsReady(res.data.isReady);
        setResultData(res.data.data);
      }
    } catch (err) {
      console.error("Fetch results error:", err);

      if (err.response?.status === 401) {
        router.push("/login?session=expired");
        return;
      }

      if (err.response?.status === 403 && err.response?.data?.isLocked) {
        // Locked state
        setIsLocked(true);
        setLockedSummary(err.response.data.requestSummary || null);
      } else {
        setErrorMsg(
          err.response?.data?.message || "Failed to load counselling results. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [requestId]);

  // Loading Skeleton
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Verifying cryptographic entitlement & loading results...
        </p>
      </div>
    );
  }

  // =========================================================================
  // STATE 1: RESULTS LOCKED (User has not purchased Premium Plan)
  // =========================================================================
  if (isLocked) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto pb-12">
        {/* Curved Mint Hero Container matching HealthPlus Medical UI */}
        <div className="bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] text-[#1f6f78] rounded-[36px] p-8 sm:p-12 shadow-sm relative overflow-hidden border border-[#93e4c1]/60 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-white border border-[#93e4c1] text-[#3baea0] flex items-center justify-center mx-auto shadow-md ring-8 ring-[#93e4c1]/20">
            <Lock className="w-10 h-10" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white text-[#118a7e] text-xs font-bold uppercase tracking-wider border border-[#93e4c1] shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>Premium Access Required</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1f6f78] tracking-tight">
              Your Counselling Results Are Locked
            </h1>
            <p className="text-xs sm:text-sm text-[#118a7e] font-medium leading-relaxed">
              Purchase an authorized Premium Plan to unlock your confidential counselling results, personalized medical college recommendations, and quota cut-off analysis.
            </p>
          </div>

          {lockedSummary && (
            <div className="bg-white/90 rounded-2xl p-4 border border-[#93e4c1]/60 max-w-md mx-auto flex items-center justify-around text-xs shadow-2xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Request Ref</span>
                <span className="font-mono font-black text-[#1f6f78]">{lockedSummary.requestNumber}</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Academic Cycle</span>
                <span className="font-bold text-[#1f6f78]">{lockedSummary.academicYear}</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Degree Level</span>
                <span className="font-bold text-[#1f6f78]">{lockedSummary.admissionLevel}</span>
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/student/premium-plans?requestId=${requestId}`}
              className="px-8 py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#3baea0]/30 transition flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>View Premium Plans & Unlock Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/student/counselling"
              className="px-6 py-3.5 rounded-full bg-white hover:bg-[#dcf5eb] text-[#1f6f78] text-xs sm:text-sm font-bold border border-[#93e4c1]/60 transition shadow-2xs"
            >
              Back to My Requests
            </Link>
          </div>
        </div>

        {/* Blurred Teaser Preview */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs relative overflow-hidden space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recommended Medical Colleges (Confidential)</h3>
              <p className="text-xs text-slate-500">Personalized institutional matches based on your verified NEET score</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>3+ Matches Locked</span>
            </span>
          </div>

          {/* Dummy Blurred Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 filter blur-xs select-none pointer-events-none opacity-60">
            {[1, 2, 3].map((n) => (
              <div key={n} className="border border-slate-200 rounded-2xl p-5 space-y-3 bg-slate-50">
                <div className="w-10 h-10 rounded-xl bg-indigo-100" />
                <div className="h-4 bg-slate-300 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-3 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              href={`/student/premium-plans?requestId=${requestId}`}
              className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Upgrade to unlock the complete personalized recommendation matrix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 2: PREMIUM ACTIVE BUT REVIEW IN PROGRESS
  // =========================================================================
  if (!isReady) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto pb-12">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 shadow-sm text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto ring-8 ring-indigo-50">
            <Clock className="w-10 h-10 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Premium Entitlement Verified</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              Counselling Review in Progress
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your counselling request is being reviewed. Results will be available once the counselling team completes the process.
            </p>
          </div>

          {/* Progress Timeline */}
          <div className="max-w-xl mx-auto pt-4">
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto font-bold text-xs">
                  ✓
                </div>
                <span className="font-bold text-slate-900 block text-[11px]">Submitted</span>
                <span className="text-[10px] text-slate-400">Request Confirmed</span>
              </div>
              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center mx-auto font-bold text-xs animate-pulse">
                  2
                </div>
                <span className="font-bold text-indigo-700 block text-[11px]">Assigned</span>
                <span className="text-[10px] text-indigo-500">Under Review</span>
              </div>
              <div className="space-y-1.5 opacity-40">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto font-bold text-xs">
                  3
                </div>
                <span className="font-bold text-slate-700 block text-[11px]">Quota Match</span>
                <span className="text-[10px] text-slate-400">Evaluating Seats</span>
              </div>
              <div className="space-y-1.5 opacity-40">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto font-bold text-xs">
                  4
                </div>
                <span className="font-bold text-slate-700 block text-[11px]">Published</span>
                <span className="text-[10px] text-slate-400">Dossier Ready</span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-center gap-3">
            <Link
              href="/student/counselling"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
            >
              Back to My Requests
            </Link>
            <button
              onClick={fetchResults}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              Refresh Status
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 3: RESULTS UNLOCKED & READY TO INSPECT
  // =========================================================================
  const recColleges = resultData?.recommendedColleges || [];
  const assignedCounsellor = resultData?.assignedCounsellor;
  const studentNotes = resultData?.studentNotes || [];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* 1. Unlocked Header Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <Unlock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Official Recommendations Dossier • Premium Unlocked</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Personalized MBBS Counselling Results
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Reference: <span className="font-mono font-bold text-white">{resultData?.requestNumber}</span> • Academic Cycle:{" "}
              <span className="font-semibold text-white">{resultData?.academicYear}</span> ({resultData?.admissionLevel})
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Dossier</span>
            </button>
            <Link
              href="/colleges/compare"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Compare Colleges</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Counsellor Advisory Remarks Box */}
      {(resultData?.counsellorRemarks || resultData?.recommendationsSummary) && (
        <div className="bg-white rounded-3xl border border-indigo-200/80 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Admissions Directorate Official Assessment
              </h2>
              <p className="text-[11px] text-slate-500">Expert evaluation authored by your assigned admissions officer</p>
            </div>
          </div>

          {resultData.recommendationsSummary && (
            <div className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
              {resultData.recommendationsSummary}
            </div>
          )}

          {resultData.counsellorRemarks && (
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Key Strategic Remarks:
              </span>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                &ldquo;{resultData.counsellorRemarks}&rdquo;
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. Recommended Medical Colleges Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recommended Medical Institutions</h2>
            <p className="text-xs text-slate-500">
              Matched against your NEET score, state domicile, and quota preferences
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            {recColleges.length} Verified Match{recColleges.length === 1 ? "" : "es"}
          </span>
        </div>

        {recColleges.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-500">
            No specific college institutions configured in this dossier yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recColleges.map((item, idx) => {
              const college = item.college;
              const course = item.course;

              return (
                <div
                  key={idx}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        {item.matchScore || 90}% Match
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition leading-snug">
                        {college?.name || "Medical College"}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {college?.location?.city || "City"}, {college?.location?.state || "State"}
                        </span>
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="text-slate-400">Target Degree:</span>
                        <span className="font-semibold text-slate-800">{course?.name || "MBBS"}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="text-slate-400">Quota:</span>
                        <span className="font-semibold text-indigo-700">{item.quota || "AIQ"}</span>
                      </div>
                      {item.estimatedFee && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="text-slate-400">Estimated Annual Fee:</span>
                          <span className="font-bold text-slate-900">
                            ₹{item.estimatedFee.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                    </div>

                    {item.remarks && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 italic">
                        &ldquo;{item.remarks}&rdquo;
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <Link
                      href={college?._id ? `/colleges/${college._id}` : "/colleges"}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Inspect College Matrix</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Assigned Counsellor Profile Card */}
      {assignedCounsellor && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Assigned Admissions Officer</h3>
            <p className="text-xs text-slate-500">Your dedicated directorate counsellor for follow-up advisory</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-600/25 shrink-0">
                {assignedCounsellor.name?.charAt(0).toUpperCase() || "C"}
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">{assignedCounsellor.name}</h4>
                <p className="text-xs text-indigo-600 font-semibold">
                  {assignedCounsellor.qualification || "Senior Admissions Officer"}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Specialization: {assignedCounsellor.specialization || "NEET & MBBS Admissions"} • Exp: {assignedCounsellor.experience || "5+ Years"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {assignedCounsellor.phone && (
                <a
                  href={`tel:${assignedCounsellor.phone}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{assignedCounsellor.phone}</span>
                </a>
              )}
              {assignedCounsellor.email && (
                <a
                  href={`mailto:${assignedCounsellor.email}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>{assignedCounsellor.email}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Student Visible Notes / Consultation Logs */}
      {studentNotes.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Consultation Session Notes</h3>
            <p className="text-xs text-slate-500">Verified session notes recorded during your counselling reviews</p>
          </div>

          <div className="space-y-3">
            {studentNotes.map((note, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-700 uppercase tracking-wide text-[10px] bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                    {note.category || "General Advisory"}
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    {new Date(note.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">{note.content}</p>
                {note.author && (
                  <p className="text-[11px] text-slate-400">Recorded by: {note.author.name}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
