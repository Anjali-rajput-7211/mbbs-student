"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  Calendar,
  Clock,
  Video,
  Phone,
  Users,
  MessageSquare,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Mail,
  X,
  FileText,
  Sparkles,
  Repeat,
  Ban,
  GraduationCap,
  Award,
  Building2,
} from "lucide-react";

const API = "http://localhost:5000";

const STATUS_CONFIG = {
  scheduled: {
    label: "Scheduled",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  confirmed: {
    label: "Confirmed",
    bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dot: "bg-indigo-500",
  },
  completed: {
    label: "Completed",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    bg: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
  rescheduled: {
    label: "Rescheduled",
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  no_show: {
    label: "No Show",
    bg: "bg-slate-100 text-slate-700 border-slate-300",
    dot: "bg-slate-400",
  },
};

const MODE_CONFIG = {
  phone: {
    label: "Phone Consultation",
    icon: Phone,
    color: "text-amber-600 bg-amber-50 border-amber-200",
    desc: "Direct telephone voice call with assigned admissions officer",
  },
  video: {
    label: "1-on-1 Video Session",
    icon: Video,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    desc: "Live video meeting with choice-filling screen guidance",
  },
  in_person: {
    label: "In-Person Directorate",
    icon: Users,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    desc: "Face-to-face consultation at admissions directorate office",
  },
  chat: {
    label: "Verified Chat Advisory",
    icon: MessageSquare,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    desc: "Asynchronous secure messaging and query resolution",
  },
};

const NOTE_CATEGORIES = {
  academic: { label: "Academic Guidance", bg: "bg-blue-50 text-blue-700 border-blue-200", icon: GraduationCap },
  budget: { label: "Budget & Fees", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Building2 },
  preferences: { label: "College Preferences", bg: "bg-purple-50 text-purple-700 border-purple-200", icon: Award },
  follow_up: { label: "Follow-Up Action", bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
  general: { label: "General Discussion", bg: "bg-slate-50 text-slate-700 border-slate-200", icon: FileText },
};

export default function AppointmentDossierPage() {
  const { id } = useParams();
  const router = useRouter();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Student Counselling Notes State (Read-only)
  const [studentNotes, setStudentNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [noteCategoryFilter, setNoteCategoryFilter] = useState("all");

  // Toast State
  const [toast, setToast] = useState({ show: false, message: "", type: "info" });
  const showToast = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "info" }), 4500);
  };

  // Cancel Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Reschedule Modal State
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleStartTime, setRescheduleStartTime] = useState("");
  const [rescheduleEndTime, setRescheduleEndTime] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduling, setRescheduling] = useState(false);

  const getAuthHeaders = () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("student_token") ||
      sessionStorage.getItem("token");
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
    };
  };

  const fetchAppointmentDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API}/api/appointments/${id}`, getAuthHeaders());
      if (res.data?.success && res.data.data) {
        setAppointment(res.data.data);
      } else {
        setError(res.data?.message || "Failed to load appointment details.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load appointment details."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentNotes = async () => {
    try {
      setNotesLoading(true);
      const res = await axios.get(`${API}/api/counselling-notes/session/${id}`, getAuthHeaders());
      if (res.data?.success) {
        setStudentNotes(res.data.data || []);
      }
    } catch {
      // Notes fetch failure handled gracefully
    } finally {
      setNotesLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchAppointmentDetails();
      fetchStudentNotes();
    }
  }, [id]);

  // Handle Cancel Appointment
  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) {
      showToast("Please state a brief reason for cancellation.", "error");
      return;
    }
    try {
      setCancelling(true);
      const res = await axios.patch(
        `${API}/api/appointments/${id}/cancel`,
        { cancellationReason: cancelReason },
        getAuthHeaders()
      );
      if (res.data.success) {
        showToast("Appointment cancelled successfully.", "info");
        setCancelModalOpen(false);
        fetchAppointmentDetails();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel appointment.", "error");
    } finally {
      setCancelling(false);
    }
  };

  // Open Reschedule Modal
  const handleOpenRescheduleModal = () => {
    if (!appointment) return;
    const start = new Date(appointment.scheduledStart);
    const end = new Date(appointment.scheduledEnd);
    const dateStr = start.toISOString().split("T")[0];
    const pad = (n) => String(n).padStart(2, "0");
    const startTimeStr = `${pad(start.getHours())}:${pad(start.getMinutes())}`;
    const endTimeStr = `${pad(end.getHours())}:${pad(end.getMinutes())}`;

    setRescheduleDate(dateStr);
    setRescheduleStartTime(startTimeStr);
    setRescheduleEndTime(endTimeStr);
    setRescheduleReason("");
    setRescheduleModalOpen(true);
  };

  // Handle Reschedule Appointment
  const handleConfirmReschedule = async () => {
    if (!rescheduleDate || !rescheduleStartTime || !rescheduleEndTime) {
      showToast("Please select new date, start time, and end time.", "error");
      return;
    }

    const scheduledStart = new Date(`${rescheduleDate}T${rescheduleStartTime}:00`);
    const scheduledEnd = new Date(`${rescheduleDate}T${rescheduleEndTime}:00`);

    if (scheduledEnd <= scheduledStart) {
      showToast("End time must be after start time.", "error");
      return;
    }

    try {
      setRescheduling(true);
      const res = await axios.patch(
        `${API}/api/appointments/${id}/reschedule`,
        {
          scheduledStart: scheduledStart.toISOString(),
          scheduledEnd: scheduledEnd.toISOString(),
          rescheduleReason: rescheduleReason || "Requested by candidate",
        },
        getAuthHeaders()
      );

      if (res.data.success) {
        showToast("Appointment rescheduled successfully!", "success");
        setRescheduleModalOpen(false);
        if (res.data.data?._id) {
          router.push(`/student/appointments/${res.data.data._id}`);
        } else {
          fetchAppointmentDetails();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reschedule appointment.", "error");
    } finally {
      setRescheduling(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const calculateDuration = (startStr, endStr) => {
    if (!startStr || !endStr) return "45 Mins";
    const start = new Date(startStr);
    const end = new Date(endStr);
    const diffMins = Math.round((end - start) / (1000 * 60));
    return diffMins > 0 ? `${diffMins} Minutes` : "45 Minutes";
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 animate-spin">
          <RefreshCw className="w-6 h-6" />
        </div>
        <div className="text-center">
          <h3 className="text-sm font-bold text-slate-800">Loading Appointment Dossier</h3>
          <p className="text-xs text-slate-500 mt-1">Retrieving scheduled slot and verified counsellor records...</p>
        </div>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Link
          href="/student/appointments"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Appointments</span>
        </Link>
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-rose-900">Appointment Not Found</h3>
            <p className="text-xs text-rose-700 mt-1">{error || "The requested appointment record does not exist or has expired."}</p>
          </div>
          <button
            onClick={fetchAppointmentDetails}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[appointment.status] || STATUS_CONFIG.scheduled;
  const modeCfg = MODE_CONFIG[appointment.mode] || MODE_CONFIG.video;
  const ModeIcon = modeCfg.icon;

  const canModify = appointment.status === "scheduled" || appointment.status === "confirmed";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : toast.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : "bg-indigo-50 border-indigo-200 text-indigo-800"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            )}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/student/appointments"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Appointments List</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Appointment Dossier
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusCfg.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Reference ID: <span className="font-mono font-semibold text-slate-700">{appointment._id}</span> • Timezone: {appointment.timezone || "Asia/Kolkata"}
          </p>
        </div>

        {/* Action Buttons */}
        {canModify && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOpenRescheduleModal}
              className="px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Reschedule Slot</span>
            </button>
            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel Session</span>
            </button>
          </div>
        )}
      </div>

      {/* Rescheduled Notice Banner */}
      {appointment.rescheduledFrom && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <Repeat className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h4 className="font-bold text-amber-900">Rescheduled Appointment</h4>
            <p className="text-amber-800 mt-0.5">
              This session was rescheduled from earlier booking ID:{" "}
              <Link
                href={`/student/appointments/${typeof appointment.rescheduledFrom === "object" ? appointment.rescheduledFrom._id : appointment.rescheduledFrom}`}
                className="font-mono font-bold underline hover:text-amber-950"
              >
                {typeof appointment.rescheduledFrom === "object" ? appointment.rescheduledFrom._id : appointment.rescheduledFrom}
              </Link>
            </p>
          </div>
        </div>
      )}

      {/* Cancellation Banner */}
      {appointment.status === "cancelled" && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
          <Ban className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h4 className="font-bold text-rose-900">Appointment Cancelled</h4>
            <p className="text-rose-800 mt-0.5">
              Reason: {appointment.cancellationReason || "No specific cancellation remarks provided."}
            </p>
          </div>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Time & Schedule + Meeting Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Schedule Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Date & Slot Details</h3>
                  <p className="text-[11px] text-slate-500">Authoritative consultation schedule</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg">
                {calculateDuration(appointment.scheduledStart, appointment.scheduledEnd)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Scheduled Date</span>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  {formatDate(appointment.scheduledStart)}
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Slot Time</span>
                <div className="text-base font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span>
                    {formatTime(appointment.scheduledStart)} – {formatTime(appointment.scheduledEnd)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Standard Indian Time ({appointment.timezone || "Asia/Kolkata"})
                </div>
              </div>
            </div>
          </div>

          {/* 2. Channel & Meeting Access Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                  <ModeIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">Consultation Channel</h3>
                  <p className="text-[11px] text-slate-500">{modeCfg.label}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${modeCfg.color}`}>
                {modeCfg.label}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {modeCfg.desc}
            </p>

            {/* Mode-specific Channel Access Box */}
            {appointment.mode === "video" && (
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                    <Video className="w-4 h-4 text-indigo-600" />
                    <span>Official Video Room Access</span>
                  </div>
                  <span className="text-[11px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                    Encrypted Session
                  </span>
                </div>
                {appointment.meetingLink ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-xs text-indigo-800 truncate bg-white/80 p-2 rounded-xl border border-indigo-200 flex-1">
                      {appointment.meetingLink}
                    </span>
                    <a
                      href={appointment.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Join Meeting Room</span>
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-indigo-700">
                    Your admissions counsellor will activate and share the direct room link 15 minutes before the session begins.
                  </p>
                )}
              </div>
            )}

            {appointment.mode === "phone" && (
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Phone className="w-4 h-4 text-amber-600" />
                  <span>Direct Telephone Call Protocol</span>
                </div>
                <p className="text-xs text-amber-800">
                  Your counsellor will dial your registered mobile number at the scheduled start time. Please ensure your phone is active and reachable.
                </p>
              </div>
            )}

            {appointment.mode === "in_person" && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>Directorate Premises Location</span>
                </div>
                <p className="text-xs text-emerald-800 font-medium">
                  {appointment.location || "Admissions Directorate Chamber 4, Academic Block A, National MBBS Counselling Centre"}
                </p>
                <p className="text-[11px] text-emerald-700">
                  Please bring your original NEET scorecard, Admit Card, and identity verification documents.
                </p>
              </div>
            )}

            {appointment.mode === "chat" && (
              <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                  <span>Secure Chat Consultation</span>
                </div>
                <p className="text-xs text-purple-800">
                  Real-time encrypted advisory chat with choice-filling worksheet attachments will be enabled during the session window.
                </p>
              </div>
            )}
          </div>

          {/* 3. Linked Counselling Request Summary */}
          {appointment.counsellingRequest && (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Linked Counselling Request</h3>
                    <p className="text-[11px] text-slate-500">Root admission advisory application</p>
                  </div>
                </div>
                <Link
                  href="/student/counselling"
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <span>View All Requests</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Request No</span>
                  <div className="text-xs font-mono font-bold text-slate-800 mt-0.5 truncate">
                    {appointment.counsellingRequest.requestNumber || appointment.counsellingRequest._id}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Academic Year</span>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">
                    {appointment.counsellingRequest.academicYear || "AY 2026-27"}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Level</span>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">
                    {appointment.counsellingRequest.admissionLevel || "UG (MBBS)"}
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Request Status</span>
                  <div className="text-xs font-bold text-indigo-600 mt-0.5 capitalize">
                    {appointment.counsellingRequest.status || "Assigned"}
                  </div>
                </div>
              </div>

              {/* Linked Overall Counselling Case */}
              {appointment.session && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Parent Case:</span>
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                      {appointment.session.sessionNumber || "CS-Active"}
                    </span>
                    <span className="text-slate-700 font-semibold">{appointment.session.title || ""}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                    Case: {appointment.session.status?.replace("_", " ") || "Active"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 4. Counselling Notes & Guidance Shared with Student */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Counselling Notes & Guidance Desk
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Official advisory insights and recommended college paths recorded for you
                  </p>
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <select
                  value={noteCategoryFilter}
                  onChange={(e) => setNoteCategoryFilter(e.target.value)}
                  className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  <option value="all">All Guidance Categories</option>
                  <option value="academic">Academic Guidance</option>
                  <option value="budget">Budget & Fees</option>
                  <option value="preferences">College Preferences</option>
                  <option value="follow_up">Follow-Up Action</option>
                  <option value="general">General Advisory</option>
                </select>
              </div>
            </div>

            {notesLoading ? (
              <div className="py-8 text-center text-slate-400">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                <span className="text-xs">Loading counsellor guidance notes...</span>
              </div>
            ) : studentNotes.filter((n) => noteCategoryFilter === "all" || n.category === noteCategoryFilter).length === 0 ? (
              <div className="py-8 text-center text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 p-6">
                <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <h4 className="font-bold text-slate-800 text-xs">No Guidance Notes Published Yet</h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-md mx-auto">
                  Your designated admissions officer has not published official observations for this slot yet. Once your session is conducted, guidance notes and merit insights will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {studentNotes
                  .filter((n) => noteCategoryFilter === "all" || n.category === noteCategoryFilter)
                  .map((note) => {
                    const catCfg = NOTE_CATEGORIES[note.category] || NOTE_CATEGORIES.general;
                    const CatIcon = catCfg.icon;

                    return (
                      <div
                        key={note._id}
                        className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                              {(note.author?.name || "C").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 text-xs">
                                  {note.author?.name || "Official Admissions Counsellor"}
                                </span>
                                <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold">
                                  Verified Officer
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {new Date(note.createdAt).toLocaleString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                                {note.editedAt && (
                                  <span className="text-amber-600 ml-1.5 font-medium">
                                    (Updated on {new Date(note.editedAt).toLocaleDateString("en-IN")})
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${catCfg.bg}`}
                          >
                            <CatIcon className="w-3 h-3" />
                            <span>{catCfg.label}</span>
                          </span>
                        </div>

                        <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-normal">
                          {note.content}
                        </div>

                        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-400">
                          <span className="flex items-center gap-1 text-slate-500">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>Official DGHS / MCC Counselling Reference Note</span>
                          </span>
                          <span className="font-mono text-slate-400">Read-Only</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Counsellor Profile Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Assigned Counsellor</h3>
                <p className="text-[11px] text-slate-500">Direct admission authority</p>
              </div>
            </div>

            {appointment.counsellor ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white font-black text-base flex items-center justify-center shadow-md shadow-indigo-500/20">
                    {(appointment.counsellor.name || "C").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {appointment.counsellor.name || "Designated Admissions Officer"}
                    </h4>
                    <p className="text-[11px] text-indigo-600 font-semibold flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>Certified Admissions Counsellor</span>
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{appointment.counsellor.email || "admissions@medcounsel.org"}</span>
                  </div>
                  {appointment.counsellor.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-700">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{appointment.counsellor.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>NEET UG & State Quota Specialization</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">
                No counsellor assigned to this record.
              </div>
            )}
          </div>

          {/* Consultation Guidelines Card */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-lg space-y-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Candidate Advisory</span>
            </div>
            <h4 className="text-sm font-black tracking-tight leading-snug">
              Preparing for Your 1-on-1 Guidance Session
            </h4>
            <ul className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>Keep your NEET score card, All India Rank (AIR), and category rank ready.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>Prepare preferred college states and budget ceilings (Govt vs Private).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>Join or be reachable 5 minutes before the scheduled start time.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* CANCEL APPOINTMENT MODAL */}
      {/* ======================================================== */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Cancel Appointment</h3>
                  <p className="text-xs text-slate-500">Confirm cancellation of scheduled consultation</p>
                </div>
              </div>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 text-xs text-slate-600 space-y-1">
              <div>
                <span className="font-bold text-slate-800">Date:</span> {formatDate(appointment.scheduledStart)}
              </div>
              <div>
                <span className="font-bold text-slate-800">Slot:</span> {formatTime(appointment.scheduledStart)} – {formatTime(appointment.scheduledEnd)}
              </div>
              <div>
                <span className="font-bold text-slate-800">Counsellor:</span> {appointment.counsellor?.name || "Assigned Officer"}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Reason for Cancellation <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Schedule conflict, already satisfied with college choices, unwell..."
                rows={3}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Keep Session
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              >
                {cancelling ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    <span>Confirm Cancel</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESCHEDULE APPOINTMENT MODAL */}
      {/* ======================================================== */}
      {rescheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Reschedule Consultation</h3>
                  <p className="text-xs text-slate-500">Choose a new convenient consultation slot</p>
                </div>
              </div>
              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  New Date <span className="text-amber-500">*</span>
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Start Time <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={rescheduleStartTime}
                    onChange={(e) => setRescheduleStartTime(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    End Time <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="time"
                    value={rescheduleEndTime}
                    onChange={(e) => setRescheduleEndTime(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Reason for Rescheduling (Optional)
                </label>
                <input
                  type="text"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="e.g., Clashing with NEET mock test"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReschedule}
                disabled={rescheduling}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              >
                {rescheduling ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Rescheduling...</span>
                  </>
                ) : (
                  <>
                    <Repeat className="w-3.5 h-3.5" />
                    <span>Confirm Reschedule</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

