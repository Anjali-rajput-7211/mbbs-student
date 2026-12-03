"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import {
  CheckSquare,
  Clock,
  Calendar,
  Phone,
  Mail,
  FileText,
  Users,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  ChevronRight,
  Info,
} from "lucide-react";

const API = "http://localhost:5000";

const TYPE_CONFIG = {
  call: { label: "Voice Consultation", icon: Phone, color: "text-amber-700 bg-amber-50 border-amber-200" },
  email: { label: "Email Advisory", icon: Mail, color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
  document: { label: "Document Verification", icon: FileText, color: "text-purple-700 bg-purple-50 border-purple-200" },
  appointment: { label: "Scheduled Meeting", icon: Calendar, color: "text-sky-700 bg-sky-50 border-sky-200" },
  other: { label: "Advisory Task", icon: Users, color: "text-slate-700 bg-slate-50 border-slate-200" },
};

export default function StudentFollowUpsPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    };
  };

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/follow-ups`, getAuthHeaders());
      if (res.data?.success) {
        setTasks(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch follow-ups error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const filteredTasks = tasks.filter((t) => {
    if (filter === "pending") return t.status === "pending" || t.status === "overdue";
    if (filter === "completed") return t.status === "completed";
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. Header Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <Link
              href="/student/counselling"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white transition font-semibold mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Counselling Desk</span>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Student Action Items Desk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Counselling Follow-up Tasks
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Official action steps, verification tasks, and callbacks scheduled by your designated admissions counsellor. Stay on schedule for upcoming merit allotment deadlines.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchFollowUps}
              disabled={loading}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition border border-slate-700 cursor-pointer"
              title="Refresh Tasks"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
            </button>
            <Link
              href="/student/counselling"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <span>Counselling Cases</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Privacy & Notice Banner */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5 leading-relaxed">
          <span className="font-bold">Student Advisory Notice:</span>
          <p className="text-blue-800">
            These action items are curated by your admissions counsellor. Please complete any requested document submissions or callback confirmations before the scheduled due dates.
          </p>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Action Items ({tasks.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === "pending" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Pending / Overdue
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === "completed" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* 4. Task Listing */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600">Loading your follow-up tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3 shadow-xs">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Action Items Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {filter === "all"
              ? "You currently have no follow-up tasks assigned by your counselling team."
              : `No ${filter} follow-up tasks found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isOverdue =
              task.status === "overdue" ||
              (task.status === "pending" && task.dueAt && new Date(task.dueAt) < new Date());
            const isDone = task.status === "completed";
            const typeConf = TYPE_CONFIG[task.type] || TYPE_CONFIG.other;
            const TypeIcon = typeConf.icon;

            return (
              <div
                key={task._id}
                className={`rounded-2xl border p-5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDone
                    ? "bg-slate-50 border-slate-200 opacity-80"
                    : isOverdue
                    ? "bg-rose-50/40 border-rose-200"
                    : "bg-white border-slate-200 hover:border-indigo-300 shadow-xs"
                }`}
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider ${typeConf.color}`}
                    >
                      <TypeIcon className="w-3 h-3" />
                      <span>{typeConf.label}</span>
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                        task.priority === "urgent" || task.priority === "high"
                          ? "bg-rose-100 text-rose-800 border-rose-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {task.priority} Priority
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                        isDone
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : isOverdue
                          ? "bg-rose-100 text-rose-800 border-rose-200 font-extrabold animate-pulse"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {isDone ? "Completed" : isOverdue ? "Overdue" : "Pending Action"}
                    </span>
                  </div>

                  <h3 className={`text-sm font-bold ${isDone ? "line-through text-slate-500" : "text-slate-900"}`}>
                    {task.title}
                  </h3>

                  {task.description && (
                    <div className="text-xs text-slate-600 bg-slate-50/70 p-3 rounded-xl border border-slate-100 leading-relaxed">
                      <span className="font-bold text-[10px] uppercase text-slate-400 block mb-0.5">Instructions</span>
                      {task.description}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Due Date:{" "}
                        <b className="text-slate-700">
                          {task.dueAt ? new Date(task.dueAt).toLocaleString("en-IN") : "No due date specified"}
                        </b>
                      </span>
                    </span>

                    {task.assignedTo && (
                      <span className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Counsellor: <b className="text-slate-700">{task.assignedTo.name || "Admissions Officer"}</b></span>
                      </span>
                    )}
                  </div>
                </div>

                {task.outcome && (
                  <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200/80 text-xs text-emerald-950 sm:max-w-xs shrink-0 space-y-1">
                    <div className="flex items-center gap-1 text-emerald-700 font-bold text-[10px] uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Admissions Outcome</span>
                    </div>
                    <p className="leading-relaxed">{task.outcome}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

