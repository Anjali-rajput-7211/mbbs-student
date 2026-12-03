"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  FileText,
  Building2,
  Award,
  ArrowLeft,
  Calendar,
  Printer,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  User,
  GraduationCap,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function ApplicationDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const getAuthHeaders = () => {
    if (typeof window === "undefined") return { headers: {} };
    const token =
      localStorage.getItem("token") || localStorage.getItem("student_token");
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { headers: {} };
  };

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const fetchApp = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const res = await axios.get(
          `${API}/getApplicationById/${id}`,
          getAuthHeaders()
        );

        if (!isMounted) return;

        if (res.data && res.data.success && res.data.data) {
          setApplication(res.data.data);
        } else {
          setErrorMsg(res.data?.message || "Application not found.");
        }
      } catch (err) {
        if (!isMounted) return;

        if (err?.response?.status === 401) {
          router.push("/login?session=expired");
          return;
        }

        if (err?.response?.status === 403) {
          setErrorMsg("Access to this application dossier is restricted to the applicant or admissions authority.");
          return;
        }

        const msg =
          err?.response?.data?.message ||
          "Failed to load application details. Please verify your connection.";
        setErrorMsg(msg);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchApp();

    return () => {
      isMounted = false;
    };
  }, [id, router]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-16 text-center space-y-4 shadow-sm max-w-4xl mx-auto">
        <div className="w-10 h-10 border-3 border-[#3baea0] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-[#1f6f78]">
          Loading candidate counselling dossier...
        </p>
      </div>
    );
  }

  if (errorMsg || !application) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-10 text-center space-y-5 max-w-md mx-auto shadow-sm">
        <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto border border-rose-200">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-base font-black text-[#1f6f78]">
            {errorMsg.includes("Forbidden") ? "Access Restricted" : "Application Not Found"}
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{errorMsg}</p>
        </div>
        <Link
          href="/student/applications"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold rounded-full transition shadow-md shadow-[#3baea0]/25 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to My Applications</span>
        </Link>
      </div>
    );
  }

  const {
    applicationNo,
    status = "submitted",
    createdAt,
    university,
    college,
    degree,
    stream,
    specialization,
    studentName,
    studentEmail,
    studentPhone,
    neetRollNumber,
    neetScore,
    neetRank,
    category,
    quota,
    remarks,
  } = application;

  const isVerified = status === "verified" || status === "allotted" || status === "admitted" || status === "approved";
  const isAllotted = status === "allotted" || status === "admitted" || status === "approved";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 1. Curved Mint Hero Container matching HealthPlus Medical UI */}
      <div className="rounded-[32px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
        {/* Subtle decorative glow circles */}
        <div className="absolute top-0 right-10 w-48 h-48 bg-[#3baea0]/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/student/applications"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#118a7e] hover:bg-[#3baea0] hover:text-white transition shadow-2xs border border-[#93e4c1]/50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Applications</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-mono text-xs font-black text-[#1f6f78] bg-white/90 border border-[#93e4c1]/60 px-3 py-0.5 rounded-full">
              {applicationNo || "APP-PENDING"}
            </span>
            <StatusBadge status={status} />
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1f6f78] tracking-tight">
            Counselling Allotment Dossier
          </h1>
          <p className="text-xs text-[#118a7e] font-semibold flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 inline" />
            <span>
              Filed on:{" "}
              <strong className="text-[#1f6f78]">
                {createdAt ? new Date(createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "Active"}
              </strong>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 relative z-10">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold transition shadow-md shadow-[#3baea0]/25 cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Print Dossier</span>
          </button>
        </div>
      </div>

      {/* 2. Allotment Lifecycle Tracker */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-7 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#93e4c1]/30 text-[#118a7e] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-bold text-[#1f6f78] uppercase tracking-wider">
            Admission Lifecycle Progression
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {/* Step 1: Submitted */}
          <div className="p-3.5 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] text-[#118a7e] font-bold flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
            <div>
              <span className="block text-[11px] font-extrabold text-[#1f6f78]">Step 1</span>
              <span>Choice Submitted</span>
            </div>
          </div>

          {/* Step 2: Verified */}
          <div
            className={`p-3.5 rounded-2xl border font-bold flex items-center gap-2.5 ${
              isVerified
                ? "bg-[#dcf5eb] border-[#93e4c1] text-[#118a7e]"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            {isVerified ? (
              <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <div>
              <span className="block text-[11px] font-extrabold text-[#1f6f78]">Step 2</span>
              <span>Verification</span>
            </div>
          </div>

          {/* Step 3: Locked */}
          <div
            className={`p-3.5 rounded-2xl border font-bold flex items-center gap-2.5 ${
              isVerified
                ? "bg-[#dcf5eb] border-[#93e4c1] text-[#118a7e]"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            {isVerified ? (
              <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <div>
              <span className="block text-[11px] font-extrabold text-[#1f6f78]">Step 3</span>
              <span>Choice Locked</span>
            </div>
          </div>

          {/* Step 4: Seat Allotted */}
          <div
            className={`p-3.5 rounded-2xl border font-bold flex items-center gap-2.5 ${
              isAllotted
                ? "bg-[#dcf5eb] border-[#93e4c1] text-[#118a7e]"
                : "bg-slate-50 border-slate-200 text-slate-400"
            }`}
          >
            {isAllotted ? (
              <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <div>
              <span className="block text-[11px] font-extrabold text-[#1f6f78]">Step 4</span>
              <span>Seat Allotted</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Institution & Academic Course Details */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-7 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <div className="w-7 h-7 rounded-full bg-[#93e4c1]/30 text-[#118a7e] flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#1f6f78]">
            Institution & Medical Program Preference
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Medical College Choice
            </span>
            <span className="font-black text-sm text-[#1f6f78] mt-1 block">
              {college?.name || "Medical College"}
            </span>
            {college?.location?.state && (
              <span className="text-[11px] text-[#118a7e] mt-1 inline-flex items-center gap-1 font-medium">
                <MapPin className="w-3 h-3 text-[#3baea0]" />
                {college.location.city ? `${college.location.city}, ` : ""}
                {college.location.state}
              </span>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Affiliated Health University
            </span>
            <span className="font-black text-sm text-[#1f6f78] mt-1 block">
              {university?.name || "State Medical University"}
            </span>
            {university?.type && (
              <span className="text-[11px] text-[#3baea0] font-bold uppercase tracking-wider mt-1 block">
                {university.type}
              </span>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Degree / Program
            </span>
            <span className="font-black text-sm text-[#1f6f78] mt-1 block">
              {degree?.name || "MBBS (Bachelor of Medicine & Surgery)"}
            </span>
            {degree?.code && (
              <span className="font-mono text-[11px] text-slate-500 block mt-0.5">
                Code: {degree.code}
              </span>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Stream / Allotment Quota
            </span>
            <span className="font-black text-sm text-[#1f6f78] mt-1 block">
              {stream?.name || specialization?.name || "Medical Sciences"}
            </span>
            {quota && (
              <span className="text-[11px] text-[#3baea0] font-bold block mt-0.5">
                Quota: {quota}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 4. Candidate NEET Credentials */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-7 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <div className="w-7 h-7 rounded-full bg-[#93e4c1]/30 text-[#118a7e] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#1f6f78]">
            Candidate NEET-UG Standing & Merit
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/40">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              NEET Roll No
            </span>
            <span className="font-mono font-black text-sm text-[#1f6f78] mt-1 block">
              {neetRollNumber || "N/A"}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] text-[#118a7e]">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Score (out of 720)
            </span>
            <span className="font-mono font-black text-base text-[#1f6f78] mt-1 block">
              {neetScore || "N/A"}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/40">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              All India Rank (AIR)
            </span>
            <span className="font-mono font-black text-sm text-[#3baea0] mt-1 block">
              {neetRank ? `#${neetRank.toLocaleString()}` : "N/A"}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/40">
            <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
              Reservation Quota
            </span>
            <span className="font-bold text-sm text-[#1f6f78] mt-1 block">
              {category || "General / Unreserved"}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#1f6f78]">
            <User className="w-3.5 h-3.5 text-[#3baea0]" />
            {studentName || "Candidate"}
          </span>
          <span className="text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            {studentEmail || "N/A"}
          </span>
          {studentPhone && (
            <>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {studentPhone}
              </span>
            </>
          )}
        </div>
      </div>

      {remarks && (
        <div className="p-5 rounded-2xl bg-[#dcf5eb]/80 border border-[#93e4c1] text-[#118a7e] text-xs">
          <span className="font-extrabold text-[#1f6f78] block mb-1">Counselling Directorate Remarks:</span>
          <p className="leading-relaxed">{remarks}</p>
        </div>
      )}
    </div>
  );
}

export default function ApplicationDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          Loading application dossier...
        </div>
      }
    >
      <ApplicationDetailsContent />
    </Suspense>
  );
}
