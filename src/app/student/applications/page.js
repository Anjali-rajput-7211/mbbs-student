"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  FileText,
  PlusCircle,
  Search,
  Building2,
  GraduationCap,
  Calendar,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const getAuthHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("student_token")
        : "";
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/getMyApplications`, getAuthHeaders());
      if (res.data && res.data.success) {
        setApplications(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch applications error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Filter list
  const filtered = applications.filter((app) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search.trim() ||
      app.applicationNo?.toLowerCase().includes(q) ||
      app.college?.name?.toLowerCase().includes(q) ||
      app.university?.name?.toLowerCase().includes(q);

    const matchStatus =
      statusFilter === "all" ||
      app.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* 1. Curved Mint Hero Container matching HealthPlus Medical UI */}
      <div className="rounded-[32px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute top-0 right-10 w-48 h-48 bg-[#3baea0]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#118a7e] bg-white/90 px-3 py-1 rounded-full border border-[#93e4c1]/60">
              Candidate Admissions Portal
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1f6f78] tracking-tight">
            My Counselling Applications
          </h1>
          <p className="text-xs text-[#118a7e] font-medium leading-relaxed max-w-xl">
            Monitor your submitted medical college preferences, allotment statuses, and round results.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <Link
            href="/student/applications/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition active:scale-[0.98] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Choice Application</span>
          </Link>
        </div>
      </div>

      {/* 2. Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by application number or college..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-full text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#3baea0] outline-none transition font-medium"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#118a7e] font-bold mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-[#3baea0]" />
            <span>Status:</span>
          </span>
          {["all", "submitted", "approved", "rejected", "pending"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-1.5 rounded-full font-bold capitalize transition cursor-pointer text-xs ${
                statusFilter === st
                  ? "bg-[#3baea0] text-white shadow-xs"
                  : "bg-[#f4fbf9] text-[#1f6f78] hover:bg-[#dcf5eb] border border-[#93e4c1]/40"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Applications Grid / List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-3xl border border-[#93e4c1]/30 bg-white p-6 skeleton-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#dcf5eb] text-[#3baea0] flex items-center justify-center mx-auto border border-[#93e4c1]">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-sm mx-auto">
            <h3 className="text-base font-black text-[#1f6f78]">No applications found</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {search || statusFilter !== "all"
                ? "No choice applications match your current filters. Try resetting your search."
                : "You have not submitted any medical counselling choice applications yet."}
            </p>
          </div>
          {!(search || statusFilter !== "all") && (
            <div className="pt-2">
              <Link
                href="/student/applications/new"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Your First Choice</span>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((app) => (
            <div
              key={app._id}
              className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 shadow-sm hover:shadow-md hover:border-[#3baea0] transition-all flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-3">
                {/* Header row: App No & Status */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-[#1f6f78] bg-[#f4fbf9] px-3 py-1 rounded-full border border-[#93e4c1]/60">
                      {app.applicationNo || "APP-2026"}
                    </span>
                    <span className="text-[11px] text-[#118a7e] font-bold">Round 1</span>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                {/* College Info */}
                <div className="flex items-start gap-3 pt-1">
                  <div className="w-10 h-10 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] flex items-center justify-center shrink-0 text-[#3baea0]">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-black text-[#1f6f78] text-sm group-hover:text-[#3baea0] transition-colors truncate">
                      {app.college?.name || "Medical College Preference"}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {app.university?.name || "State Medical Directorate"}
                    </p>
                  </div>
                </div>

                {/* Course & Degree metadata */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-[#f4fbf9] border border-[#93e4c1]/40 rounded-2xl p-3">
                    <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
                      Degree Program
                    </span>
                    <span className="text-xs font-black text-[#1f6f78] line-clamp-1 mt-0.5">
                      {app.degree?.name || app.course?.name || "MBBS"}
                    </span>
                  </div>

                  <div className="bg-[#f4fbf9] border border-[#93e4c1]/40 rounded-2xl p-3">
                    <span className="text-[10px] font-extrabold text-[#118a7e] uppercase tracking-wider block">
                      Allotment Quota
                    </span>
                    <span className="text-xs font-extrabold text-[#3baea0] line-clamp-1 mt-0.5">
                      {app.quota || "All India 15%"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {app.createdAt ? new Date(app.createdAt).toLocaleDateString("en-IN") : "Today"}
                  </span>
                </span>

                <Link
                  href={`/student/applications/${app._id}`}
                  className="inline-flex items-center gap-1 font-bold text-[#3baea0] hover:text-[#118a7e] group-hover:translate-x-0.5 transition"
                >
                  <span>View Allotment Dossier</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
