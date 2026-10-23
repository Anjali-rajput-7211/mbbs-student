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
} from "lucide-react";

const API = "http://localhost:5000";

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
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
      {/* Banner */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#111A33]">My Counselling Applications</h1>
          <p className="text-xs text-[#8491A7] mt-0.5">
            View submitted choice applications and track allotment round results.
          </p>
        </div>
        <Link
          href="/student/applications/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold shadow-xs shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Application</span>
        </Link>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-2xl border border-[#DCE4F0] p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8491A7] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by app number or college..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[#8491A7] mr-1 hidden sm:inline">Status:</span>
          {["all", "submitted", "verified", "allotted", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                statusFilter === s
                  ? "bg-[#5B5CE2] text-white"
                  : "bg-[#F5F8FC] text-[#25334D] border border-[#DCE4F0]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Applications list */}
      {loading ? (
        <div className="py-12 text-center text-xs text-[#8491A7]">Loading applications...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#DCE4F0] p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-[#8491A7] mx-auto" />
          <p className="text-sm font-bold text-[#111A33]">No Applications Found</p>
          <p className="text-xs text-[#8491A7]">Start by submitting your first counselling application.</p>
          <div className="pt-2">
            <Link
              href="/student/applications/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B5CE2] text-white text-xs font-bold rounded-xl"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Apply Now</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div
              key={app._id}
              className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#111A33] bg-[#F5F8FC] border border-[#DCE4F0] px-2 py-0.5 rounded">
                    {app.applicationNo || "APP-PENDING"}
                  </span>
                  <StatusBadge status={app.status} />
                  <span className="text-[11px] text-[#8491A7] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "Active"}</span>
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#111A33]">
                  {app.college?.name || "Medical College"}
                </h3>
                <p className="text-xs text-[#8491A7]">
                  {app.university?.name || "University"} • {app.degree?.name || "MBBS"}
                </p>
              </div>

              <div className="flex items-center justify-end">
                <Link
                  href={`/student/applications/${app._id}`}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#F5F8FC] hover:bg-[#5B5CE2] text-xs font-bold text-[#25334D] hover:text-white border border-[#DCE4F0] transition"
                >
                  <span>View Dossier</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
