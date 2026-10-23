"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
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
} from "lucide-react";

const API = "http://localhost:5000";

function ApplicationDetailsContent() {
  const params = useParams();
  const id = params?.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    if (!id) return;

    const fetchApp = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/getApplicationById/${id}`, getAuthHeaders());
        if (res.data && res.data.success) {
          setApplication(res.data.data);
        } else {
          setErrorMsg("Application not found.");
        }
      } catch (err) {
        console.error("Fetch application error:", err);
        setErrorMsg("Failed to load application details.");
      } finally {
        setLoading(false);
      }
    };

    fetchApp();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-16 text-center text-xs text-[#8491A7]">
        Loading application details...
      </div>
    );
  }

  if (errorMsg || !application) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-12 text-center space-y-4 max-w-md mx-auto">
        <FileText className="w-10 h-10 text-rose-500 mx-auto" />
        <p className="text-sm font-bold text-[#111A33]">{errorMsg || "Application Not Found"}</p>
        <Link
          href="/student/applications"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B5CE2] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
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
    studentName,
    studentEmail,
    studentPhone,
    neetRollNumber,
    neetScore,
    neetRank,
    category,
  } = application;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/student/applications"
              className="p-1 rounded-lg text-[#8491A7] hover:text-[#111A33]"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="font-mono text-xs font-bold text-[#111A33] bg-[#F5F8FC] border border-[#DCE4F0] px-2 py-0.5 rounded">
              {applicationNo || "APP-PENDING"}
            </span>
            <StatusBadge status={status} />
          </div>
          <h1 className="text-xl font-bold text-[#111A33] mt-1">Counselling Application Dossier</h1>
          <p className="text-xs text-[#8491A7]">
            Submitted: {createdAt ? new Date(createdAt).toLocaleDateString() : "Active"}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE4F0] text-xs font-bold text-[#25334D] hover:border-[#5B5CE2] transition cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#5B5CE2]" />
          <span>Print Summary</span>
        </button>
      </div>

      {/* Lifecycle */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-3 shadow-xs">
        <h3 className="text-xs font-bold text-[#8491A7] uppercase tracking-wider">
          Allotment Lifecycle
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Submitted</span>
          </div>
          <div className={`p-3 rounded-xl border font-bold flex items-center gap-2 ${status === "verified" || status === "allotted" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-[#F5F8FC] border-[#DCE4F0] text-[#8491A7]"}`}>
            {status === "verified" || status === "allotted" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4" />}
            <span>Verified</span>
          </div>
          <div className={`p-3 rounded-xl border font-bold flex items-center gap-2 ${status === "verified" || status === "allotted" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-[#F5F8FC] border-[#DCE4F0] text-[#8491A7]"}`}>
            {status === "verified" || status === "allotted" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4" />}
            <span>Choice Locked</span>
          </div>
          <div className={`p-3 rounded-xl border font-bold flex items-center gap-2 ${status === "allotted" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-[#F5F8FC] border-[#DCE4F0] text-[#8491A7]"}`}>
            {status === "allotted" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4" />}
            <span>Seat Allotted</span>
          </div>
        </div>
      </div>

      {/* College & University Details */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 pb-2 border-b border-[#DCE4F0]">
          <Building2 className="w-4 h-4 text-[#5B5CE2]" />
          <h2 className="text-sm font-bold text-[#111A33]">Institution & Degree Choice</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">Medical College</span>
            <span className="font-bold text-sm text-[#111A33]">{college?.name || "Medical College"}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">University</span>
            <span className="font-bold text-sm text-[#111A33]">{university?.name || "University"}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">Degree Level</span>
            <span className="font-bold text-sm text-[#111A33]">{degree?.name || "MBBS"}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">Stream</span>
            <span className="font-bold text-sm text-[#111A33]">{stream?.name || "Medicine"}</span>
          </div>
        </div>
      </div>

      {/* Candidate Score */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 pb-2 border-b border-[#DCE4F0]">
          <Award className="w-4 h-4 text-[#5B5CE2]" />
          <h2 className="text-sm font-bold text-[#111A33]">Candidate Credentials</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">Roll No</span>
            <span className="font-mono font-bold text-sm text-[#111A33]">{neetRollNumber || "N/A"}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">NEET Score</span>
            <span className="font-mono font-bold text-sm text-[#5B5CE2]">{neetScore || "N/A"}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">AIR Rank</span>
            <span className="font-mono font-bold text-sm text-[#111A33]">{neetRank ? `#${neetRank}` : "N/A"}</span>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0]">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">Category</span>
            <span className="font-bold text-sm text-[#111A33]">{category || "General"}</span>
          </div>
        </div>

        <div className="pt-2 text-xs text-[#8491A7] flex flex-wrap gap-4">
          <span>Candidate: <strong className="text-[#25334D]">{studentName}</strong></span>
          <span>•</span>
          <span>Email: <strong className="text-[#25334D]">{studentEmail}</strong></span>
          <span>•</span>
          <span>Phone: <strong className="text-[#25334D]">{studentPhone || "N/A"}</strong></span>
        </div>
      </div>
    </div>
  );
}

export default function ApplicationDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#8491A7]">Loading dossier...</div>}>
      <ApplicationDetailsContent />
    </Suspense>
  );
}
