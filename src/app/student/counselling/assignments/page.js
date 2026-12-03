"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Headphones,
  UserCheck,
  Phone,
  Video,
  Users,
  MessageSquare,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Search,
  ArrowRight,
  UserX,
  FileText,
  Mail,
  Sparkles,
  Info,
  X,
  Tag,
} from "lucide-react";

const API = "http://localhost:5000";

const ASSIGNMENT_STATUS_CONFIG = {
  active: {
    label: "Active Advisory",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  reassigned: {
    label: "Reassigned",
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  completed: {
    label: "Consultation Completed",
    bg: "bg-slate-100 text-slate-700 border-slate-300",
    dot: "bg-slate-400",
  },
};

const MODE_ICONS = {
  phone: Phone,
  video: Video,
  in_person: Users,
  chat: MessageSquare,
};

export default function StudentCounsellingAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modals
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [assignmentToReassign, setAssignmentToReassign] = useState(null);
  const [newCounsellorId, setNewCounsellorId] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [submittingReassign, setSubmittingReassign] = useState(false);

  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [assignmentToComplete, setAssignmentToComplete] = useState(null);
  const [submittingComplete, setSubmittingComplete] = useState(false);

  const [feedbackMsg, setFeedbackMsg] = useState({ text: "", type: "" });

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch Candidate's Assignments
  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/counselling-assignments/my`, getAuthHeaders());
      if (res.data?.success) {
        setAssignments(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch counselling assignments error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Available Counsellors Directory
  const fetchCounsellors = async () => {
    try {
      const res = await axios.get(`${API}/api/counsellors`, getAuthHeaders());
      if (res.data?.success) {
        setCounsellors(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch counsellors error:", err);
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchCounsellors();
  }, []);

  // Handle Reassignment
  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!assignmentToReassign || !newCounsellorId) return;

    try {
      setSubmittingReassign(true);
      const res = await axios.patch(
        `${API}/api/counselling-assignments/${assignmentToReassign._id}/reassign`,
        {
          newCounsellorId,
          reassignmentReason: reassignReason.trim() || "Requested by candidate",
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        setFeedbackMsg({
          text: `Your advisory session was successfully reassigned!`,
          type: "success",
        });
        setReassignModalOpen(false);
        setAssignmentToReassign(null);
        setNewCounsellorId("");
        setReassignReason("");
        fetchAssignments();
      }
    } catch (err) {
      setFeedbackMsg({
        text: err.response?.data?.message || "Failed to reassign counsellor",
        type: "error",
      });
    } finally {
      setSubmittingReassign(false);
    }
  };

  // Handle Complete Consultation
  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!assignmentToComplete) return;

    try {
      setSubmittingComplete(true);
      const res = await axios.patch(
        `${API}/api/counselling-assignments/${assignmentToComplete._id}/complete`,
        {},
        getAuthHeaders()
      );

      if (res.data?.success) {
        setFeedbackMsg({
          text: "Consultation marked as completed! Recommendations have been filed.",
          type: "success",
        });
        setCompleteModalOpen(false);
        setAssignmentToComplete(null);
        fetchAssignments();
      }
    } catch (err) {
      setFeedbackMsg({
        text: err.response?.data?.message || "Failed to complete consultation",
        type: "error",
      });
    } finally {
      setSubmittingComplete(false);
    }
  };

  // Filtered assignments
  const filtered = assignments.filter((item) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.counsellor?.name?.toLowerCase().includes(q) ||
      item.counsellor?.email?.toLowerCase().includes(q) ||
      item.counsellingRequest?.requestNumber?.toLowerCase().includes(q) ||
      item.assignmentType?.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "all" || item.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const activeCount = assignments.filter((a) => a.status === "active").length;
  const completedCount = assignments.filter((a) => a.status === "completed").length;
  const reassignedCount = assignments.filter((a) => a.status === "reassigned").length;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Official Counsellor Allocation</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              My Assigned Counsellors
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Track your dedicated admissions officers, active advisory sessions, and scheduled 1-on-1 consultations for NEET counselling.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/student/counselling"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Consultation Requests</span>
            </Link>
            <Link
              href="/student/counselling/new"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book New Session</span>
            </Link>
          </div>
        </div>

        {/* Quick KPI Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Assignments</p>
            <p className="text-xl font-black text-white mt-0.5">{assignments.length}</p>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800">
            <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Active Sessions</p>
            <p className="text-xl font-black text-emerald-400 mt-0.5">{activeCount}</p>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Completed</p>
            <p className="text-xl font-black text-slate-300 mt-0.5">{completedCount}</p>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800">
            <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Reassigned</p>
            <p className="text-xl font-black text-amber-400 mt-0.5">{reassignedCount}</p>
          </div>
        </div>
      </div>

      {/* 2. Feedback Alert */}
      {feedbackMsg.text && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between text-sm ${
            feedbackMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button
            onClick={() => setFeedbackMsg({ text: "", type: "" })}
            className="p-1 hover:bg-black/5 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Sub-Navigation Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2">
          <Link
            href="/student/counselling/assignments"
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-xs"
          >
            Assigned Counsellors ({assignments.length})
          </Link>
          <Link
            href="/student/counselling"
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            Consultation Requests
          </Link>
        </div>

        {/* Search & Status Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search counsellor, request #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="reassigned">Reassigned</option>
            <option value="completed">Completed</option>
          </select>

          <button
            onClick={fetchAssignments}
            title="Refresh"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          </button>
        </div>
      </div>

      {/* 4. Assignments Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading your counsellor assignments...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-4">
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto text-indigo-600">
            <UserCheck className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No Counsellor Assignments Found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              When you submit a counselling request, our Directorate automatically matches you with a qualified admissions officer.
            </p>
          </div>
          <Link
            href="/student/counselling/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Book a Counselling Session
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((assign) => {
            const statusConf = ASSIGNMENT_STATUS_CONFIG[assign.status] || ASSIGNMENT_STATUS_CONFIG.active;
            const ModeIcon =
              MODE_ICONS[assign.counsellingRequest?.counsellingMode] || Phone;
            const counsellor = assign.counsellor;
            const request = assign.counsellingRequest;

            return (
              <div
                key={assign._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition p-5 flex flex-col justify-between space-y-4"
              >
                {/* Header: Counsellor Profile & Status */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0">
                        {counsellor?.name ? counsellor.name.charAt(0).toUpperCase() : "A"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">
                            {counsellor?.name || "Admissions Officer"}
                          </h3>
                        </div>
                        <p className="text-xs text-indigo-600 font-medium capitalize">
                          {counsellor?.role || "Advising Specialist"}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono">{counsellor?.email}</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusConf.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConf.dot}`}></span>
                      {statusConf.label}
                    </span>
                  </div>

                  {/* Schema Details Pill Bar */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded-md border border-slate-200">
                      Mode: <b className="capitalize text-slate-900">{assign.assignmentType}</b>
                    </span>
                    <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 font-semibold rounded-md border border-purple-100">
                      Req #{request?.requestNumber || "CR-2026"}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Assigned: {new Date(assign.assignedAt || assign.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  {/* Linked Request Details Box */}
                  {request && (
                    <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <ModeIcon className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="capitalize">{request.counsellingMode?.replace("_", " ")} Consultation</span>
                        </span>
                        <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                          {request.admissionLevel} {request.academicYear}
                        </span>
                      </div>

                      {request.preferredTime?.date && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>
                            Slot: {new Date(request.preferredTime.date).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reassignment Audit Details (Schema: reassignedTo, reassignmentReason, endedAt) */}
                  {assign.status === "reassigned" && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <UserX className="w-3.5 h-3.5 text-amber-600" />
                        Reassigned on {assign.endedAt ? new Date(assign.endedAt).toLocaleDateString("en-IN") : "Recently"}
                      </div>
                      {assign.reassignedTo && (
                        <div>
                          Transferred to: <b>{assign.reassignedTo.name || "Next Available Officer"}</b>
                        </div>
                      )}
                      {assign.reassignmentReason && (
                        <div className="text-[11px] text-amber-800 italic">
                          "{assign.reassignmentReason}"
                        </div>
                      )}
                    </div>
                  )}

                  {/* Completed Audit Details (Schema: endedAt) */}
                  {assign.status === "completed" && (
                    <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Consultation Concluded</span>
                      </div>
                      {assign.endedAt && (
                        <span className="text-[11px] text-slate-500">
                          Ended: {new Date(assign.endedAt).toLocaleDateString("en-IN")}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* Direct Contact Phone */}
                    {counsellor?.phone && assign.status === "active" && (
                      <a
                        href={`tel:${counsellor.phone}`}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl border border-indigo-200 transition text-xs font-semibold flex items-center gap-1"
                        title="Call Counsellor"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Call</span>
                      </a>
                    )}

                    {/* Direct Email */}
                    {counsellor?.email && (
                      <a
                        href={`mailto:${counsellor.email}?subject=Consultation%20Inquiry%20Req%20${request?.requestNumber || ""}`}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition text-xs font-semibold flex items-center gap-1"
                        title="Email Counsellor"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Email</span>
                      </a>
                    )}

                    {/* View Details Modal */}
                    <button
                      onClick={() => setSelectedAssignment(assign)}
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </div>

                  {/* Candidate Interactive Controls */}
                  {assign.status === "active" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setAssignmentToReassign(assign);
                          setNewCounsellorId("");
                          setReassignReason("");
                          setReassignModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl border border-amber-200 transition cursor-pointer"
                      >
                        Request Change
                      </button>

                      <button
                        onClick={() => {
                          setAssignmentToComplete(assign);
                          setCompleteModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-200 transition cursor-pointer"
                      >
                        Mark Done
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: VIEW FULL ASSIGNMENT DOSSIER */}
      {/* ======================================================== */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <UserCheck className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Counselling Assignment Dossier
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    ID: {selectedAssignment._id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Counsellor Profile */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
                  Assigned Admissions Counsellor
                </span>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div>
                    <span className="text-slate-400 block">Name</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {selectedAssignment.counsellor?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Role</span>
                    <span className="font-semibold text-indigo-600 capitalize">
                      {selectedAssignment.counsellor?.role}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span>{selectedAssignment.counsellor?.email || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone</span>
                    <span>{selectedAssignment.counsellor?.phone || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Assignment Schema Attributes */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Assignment Type</span>
                  <span className="font-bold text-slate-800 capitalize">
                    {selectedAssignment.assignmentType} Allocation
                  </span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Session Status</span>
                  <span className="font-bold text-slate-800 capitalize">
                    {selectedAssignment.status}
                  </span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Assigned At</span>
                  <span className="font-semibold text-slate-700">
                    {new Date(selectedAssignment.assignedAt || selectedAssignment.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-slate-400 block text-[11px]">Assigned By</span>
                  <span className="font-semibold text-slate-700">
                    {selectedAssignment.assignedBy?.name || "Admissions Directorate"}
                  </span>
                </div>
              </div>

              {/* Reassignment Audit */}
              {selectedAssignment.status === "reassigned" && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-amber-900">
                  <div className="font-bold">Reassignment Record</div>
                  <div>Transferred To: <b>{selectedAssignment.reassignedTo?.name || "New Officer"}</b></div>
                  {selectedAssignment.reassignmentReason && (
                    <div>Reason: "{selectedAssignment.reassignmentReason}"</div>
                  )}
                  {selectedAssignment.endedAt && (
                    <div>Ended: {new Date(selectedAssignment.endedAt).toLocaleString("en-IN")}</div>
                  )}
                </div>
              )}

              {/* Completed Audit */}
              {selectedAssignment.status === "completed" && selectedAssignment.endedAt && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
                  <b>Concluded On:</b> {new Date(selectedAssignment.endedAt).toLocaleString("en-IN")}
                </div>
              )}

              {/* Linked Request Summary */}
              {selectedAssignment.counsellingRequest && (
                <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-1">
                  <span className="font-bold text-indigo-700 uppercase tracking-wider block text-[10px]">
                    Linked Counselling Request
                  </span>
                  <div className="font-mono font-bold text-slate-900">
                    {selectedAssignment.counsellingRequest.requestNumber}
                  </div>
                  <div className="text-slate-600">
                    Level: {selectedAssignment.counsellingRequest.admissionLevel} &bull; Year: {selectedAssignment.counsellingRequest.academicYear} &bull; Mode: {selectedAssignment.counsellingRequest.counsellingMode}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
              <button
                onClick={() => setSelectedAssignment(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: REQUEST COUNSELLOR REASSIGNMENT */}
      {/* ======================================================== */}
      {reassignModalOpen && assignmentToReassign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <UserX className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Request Counsellor Change</h3>
                  <p className="text-xs text-slate-500">
                    Current: {assignmentToReassign.counsellor?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setReassignModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select New Counsellor / Officer *
                </label>
                <select
                  required
                  value={newCounsellorId}
                  onChange={(e) => setNewCounsellorId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">-- Choose preferred advisor --</option>
                  {counsellors
                    .filter((c) => c._id !== assignmentToReassign.counsellor?._id)
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.email}) - {c.role}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Reason for Request *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g., Requesting guidance specialized in NEET PG DNB seats, or language preference."
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReassignModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReassign}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submittingReassign && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  Confirm Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: MARK CONSULTATION AS COMPLETED */}
      {/* ======================================================== */}
      {completeModalOpen && assignmentToComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Mark Consultation Done</h3>
                  <p className="text-xs text-slate-500">
                    With {assignmentToComplete.counsellor?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCompleteModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Have you completed your counselling consultation with <b>{assignmentToComplete.counsellor?.name}</b>? Marking this session completed will update your request status to <i>Recommendations Shared</i>.
              </p>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingComplete}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submittingComplete && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  Confirm Session Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

