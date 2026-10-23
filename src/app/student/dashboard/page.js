"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  User,
  FileText,
  Building2,
  GraduationCap,
  Sparkles,
  PlusCircle,
  Award,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const API = "http://localhost:5000";

export default function StudentDashboardPage() {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch Dashboard Data directly using Axios
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Load stored user
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {}
      }

      // Fetch Applications from backend
      const resApps = await axios.get(`${API}/getMyApplications`, getAuthHeaders());
      if (resApps.data && resApps.data.success) {
        setApplications(resApps.data.data || []);
      }

      // Fetch Profile for latest updates
      try {
        const resProf = await axios.get(`${API}/getMyProfile`, getAuthHeaders());
        if (resProf.data && resProf.data.success) {
          setUser(resProf.data.data);
          localStorage.setItem("user", JSON.stringify(resProf.data.data));
        }
      } catch {}
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const activeApp = applications[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-[#111A33] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-[#111A33]">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5B5CE2]/20 text-[#5B5CE2] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEET Counselling 2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Hello, {user?.name || "Candidate"}!
            </h1>
            <p className="text-xs sm:text-sm text-[#8491A7] max-w-xl">
              Welcome to your counselling dashboard. Track applications, view college seat matrix, and check seat allotments.
            </p>
          </div>

          <Link
            href="/student/applications/new"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold shadow-md shadow-[#5B5CE2]/30 transition shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Application</span>
          </Link>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Applications Card */}
        <div className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#8491A7] uppercase tracking-wider">
                My Applications
              </span>
              <FileText className="w-4 h-4 text-[#5B5CE2]" />
            </div>
            <span className="text-3xl font-black text-[#111A33] font-mono">
              {applications.length}
            </span>
            <p className="text-xs text-[#8491A7] mt-1">Submitted choice filings</p>
          </div>
          <Link
            href="/student/applications"
            className="text-xs font-bold text-[#5B5CE2] hover:underline pt-3 inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Latest Allotment Status */}
        <div className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#8491A7] uppercase tracking-wider">
                Current Allotment
              </span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              {activeApp ? (
                <StatusBadge status={activeApp.status} />
              ) : (
                <span className="text-xs font-bold text-[#8491A7]">No Application Yet</span>
              )}
            </div>
            <p className="text-xs text-[#8491A7] mt-2 truncate">
              {activeApp?.college?.name || "Apply to participate in counselling rounds"}
            </p>
          </div>
          {activeApp && (
            <Link
              href={`/student/applications/${activeApp._id}`}
              className="text-xs font-bold text-emerald-600 hover:underline pt-3 inline-flex items-center gap-1"
            >
              <span>View Dossier</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Candidate Verification */}
        <div className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#8491A7] uppercase tracking-wider">
                Verification Status
              </span>
              <ShieldCheck className="w-4 h-4 text-[#5B5CE2]" />
            </div>
            <span className="text-base font-bold text-[#111A33] block">
              {user?.isVerified ? "Verified Candidate" : "Pending Verification"}
            </span>
            <p className="text-xs text-[#8491A7] mt-1">
              {user?.isVerified
                ? "NEET score and documents approved"
                : "Documents under review"}
            </p>
          </div>
          <Link
            href="/student/profile"
            className="text-xs font-bold text-[#5B5CE2] hover:underline pt-3 inline-flex items-center gap-1"
          >
            <span>View Profile</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#DCE4F0]">
          <div>
            <h2 className="text-base font-bold text-[#111A33]">Recent Applications</h2>
            <p className="text-xs text-[#8491A7]">Track round status in real time</p>
          </div>
          <Link
            href="/student/applications"
            className="text-xs font-bold text-[#5B5CE2] hover:underline"
          >
            See All ({applications.length})
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-[#8491A7]">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <FileText className="w-8 h-8 text-[#8491A7] mx-auto" />
            <p className="text-sm font-bold text-[#111A33]">No Applications Found</p>
            <p className="text-xs text-[#8491A7]">Create your first application to get started.</p>
            <div className="pt-2">
              <Link
                href="/student/applications/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Application</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE4F0] text-[#8491A7] uppercase font-bold text-[10px]">
                  <th className="pb-3">App Number</th>
                  <th className="pb-3">Medical College</th>
                  <th className="pb-3">University</th>
                  <th className="pb-3">Course</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE4F0]/60">
                {applications.slice(0, 5).map((app) => (
                  <tr key={app._id} className="hover:bg-[#F5F8FC]">
                    <td className="py-3 font-mono font-bold text-[#111A33]">
                      {app.applicationNo || "APP-PENDING"}
                    </td>
                    <td className="py-3 font-semibold text-[#111A33]">
                      {app.college?.name || "Medical College"}
                    </td>
                    <td className="py-3 text-[#8491A7]">{app.university?.name || "University"}</td>
                    <td className="py-3 font-medium text-[#25334D]">{app.degree?.name || "MBBS"}</td>
                    <td className="py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/student/applications/${app._id}`}
                        className="text-xs font-bold text-[#5B5CE2] hover:underline"
                      >
                        View Dossier
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Explorer Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/universities"
          className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111A33]">Explore Universities</h3>
              <p className="text-xs text-[#8491A7]">Browse participating university boards</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8491A7]" />
        </Link>

        <Link
          href="/colleges"
          className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 text-[#3B82F6] flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111A33]">Medical Colleges Directory</h3>
              <p className="text-xs text-[#8491A7]">Inspect seat matrix and quota eligibility</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8491A7]" />
        </Link>
      </div>
    </div>
  );
}
