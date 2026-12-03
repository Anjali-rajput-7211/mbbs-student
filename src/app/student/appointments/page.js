"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Mail,
  X,
  FileText,
  Sparkles,
  CalendarDays,
  PlusCircle,
  HelpCircle,
  Repeat,
  Ban,
  Eye,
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
    desc: "Direct voice call with your assigned admissions officer",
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
    desc: "Face-to-face consultation at admissions office",
  },
  chat: {
    label: "Verified Chat Advisory",
    icon: MessageSquare,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    desc: "Asynchronous secure messaging and query resolution",
  },
};

export default function StudentAppointmentsPage() {
  const [activeTab, setActiveTab] = useState("my-appointments"); // "my-appointments" | "book"

  // Appointments List State
  const [appointments, setAppointments] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    rescheduled: 0,
  });

  // Booking Form State
  const [eligibleRequests, setEligibleRequests] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [mode, setMode] = useState("video");
  const [meetingLink, setMeetingLink] = useState("");
  const [location, setLocation] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookedSuccessData, setBookedSuccessData] = useState(null);

  // Cancel Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [apptToCancel, setApptToCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  // Reschedule Modal State
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [apptToReschedule, setApptToReschedule] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleStart, setRescheduleStart] = useState("11:00");
  const [rescheduleEnd, setRescheduleEnd] = useState("11:30");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [submittingReschedule, setSubmittingReschedule] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");

  const [toastMsg, setToastMsg] = useState({ text: "", type: "" });

  const showToast = (text, type = "success") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: "", type: "" }), 4000);
  };

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch Student Appointments
  const fetchAppointments = async () => {
    try {
      setLoadingAppts(true);
      let url = `${API}/api/appointments/my-appointments`;
      if (statusFilter !== "all") {
        url += `?status=${statusFilter}`;
      }
      const res = await axios.get(url, getAuthHeaders());
      if (res.data?.success) {
        setAppointments(res.data.data || []);
        if (res.data.stats) setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Fetch appointments error:", err);
      showToast(err.response?.data?.message || "Failed to load appointments", "error");
    } finally {
      setLoadingAppts(false);
    }
  };

  // 2. Fetch Eligible Requests for Booking
  const fetchEligibleRequests = async () => {
    try {
      setLoadingEligible(true);
      const res = await axios.get(`${API}/api/appointments/eligible-requests`, getAuthHeaders());
      if (res.data?.success) {
        const list = res.data.data || [];
        setEligibleRequests(list);

        // Pre-select first eligible request that has an assigned counsellor
        const firstAssigned = list.find((r) => r.isCounsellorAssigned);
        if (firstAssigned) {
          setSelectedRequestId(firstAssigned._id);
        } else if (list.length > 0) {
          setSelectedRequestId(list[0]._id);
        }
      }
    } catch (err) {
      console.error("Fetch eligible requests error:", err);
    } finally {
      setLoadingEligible(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter]);

  useEffect(() => {
    if (activeTab === "book") {
      fetchEligibleRequests();
    }
  }, [activeTab]);

  // Selected Counselling Request details
  const selectedRequest = eligibleRequests.find((r) => r._id === selectedRequestId);
  const isCounsellorAvailable = selectedRequest?.isCounsellorAssigned === true;

  // 3. Handle Book Appointment Form Submission
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookingError("");

    if (!selectedRequestId) {
      setBookingError("Please select an eligible counselling request.");
      return;
    }

    if (!isCounsellorAvailable) {
      setBookingError("A counsellor has not been assigned to your request yet.");
      return;
    }

    if (!appointmentDate || !startTime || !endTime) {
      setBookingError("Please provide date, start time, and end time.");
      return;
    }

    const scheduledStart = new Date(`${appointmentDate}T${startTime}:00`);
    const scheduledEnd = new Date(`${appointmentDate}T${endTime}:00`);

    if (isNaN(scheduledStart.getTime()) || isNaN(scheduledEnd.getTime())) {
      setBookingError("Invalid date/time format.");
      return;
    }

    if (scheduledEnd <= scheduledStart) {
      setBookingError("End time must be later than start time.");
      return;
    }

    const now = new Date();
    if (scheduledStart < new Date(now.getTime() - 2 * 60 * 1000)) {
      setBookingError("Cannot schedule an appointment in the past.");
      return;
    }

    try {
      setSubmittingBooking(true);
      const payload = {
        counsellingRequest: selectedRequestId,
        scheduledStart: scheduledStart.toISOString(),
        scheduledEnd: scheduledEnd.toISOString(),
        timezone,
        mode,
        meetingLink: mode === "video" ? meetingLink.trim() : "",
        location: mode === "in_person" ? location.trim() : "",
      };

      const res = await axios.post(`${API}/api/appointments`, payload, getAuthHeaders());
      if (res.data?.success) {
        setBookedSuccessData(res.data.data);
        showToast("Appointment booked successfully!", "success");
        fetchAppointments();
      }
    } catch (err) {
      console.error("Booking error:", err);
      setBookingError(err.response?.data?.message || "Failed to book appointment.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  // 4. Handle Cancel Appointment
  const handleOpenCancelModal = (appt) => {
    setApptToCancel(appt);
    setCancelReason("");
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!apptToCancel) return;
    try {
      setSubmittingCancel(true);
      const res = await axios.patch(
        `${API}/api/appointments/${apptToCancel._id}/cancel`,
        { cancellationReason: cancelReason.trim() || "Cancelled by candidate" },
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast("Appointment cancelled successfully.", "info");
        setCancelModalOpen(false);
        fetchAppointments();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel appointment", "error");
    } finally {
      setSubmittingCancel(false);
    }
  };

  // 5. Handle Reschedule Appointment
  const handleOpenRescheduleModal = (appt) => {
    setApptToReschedule(appt);
    setRescheduleError("");
    setRescheduleReason("");

    // Pre-fill date with existing date or tomorrow
    const existingDate = new Date(appt.scheduledStart);
    const dateStr = existingDate.toISOString().split("T")[0];
    setRescheduleDate(dateStr);

    const pad = (n) => String(n).padStart(2, "0");
    const startStr = `${pad(existingDate.getHours())}:${pad(existingDate.getMinutes())}`;
    setRescheduleStart(startStr);

    const existingEnd = new Date(appt.scheduledEnd);
    const endStr = `${pad(existingEnd.getHours())}:${pad(existingEnd.getMinutes())}`;
    setRescheduleEnd(endStr);

    setRescheduleModalOpen(true);
  };

  const handleConfirmReschedule = async () => {
    if (!apptToReschedule) return;
    setRescheduleError("");

    if (!rescheduleDate || !rescheduleStart || !rescheduleEnd) {
      setRescheduleError("Please select date, start time, and end time.");
      return;
    }

    const newStart = new Date(`${rescheduleDate}T${rescheduleStart}:00`);
    const newEnd = new Date(`${rescheduleDate}T${rescheduleEnd}:00`);

    if (newEnd <= newStart) {
      setRescheduleError("End time must be later than start time.");
      return;
    }

    if (newStart < new Date(Date.now() - 2 * 60 * 1000)) {
      setRescheduleError("Cannot reschedule to a past date/time.");
      return;
    }

    try {
      setSubmittingReschedule(true);
      const payload = {
        scheduledStart: newStart.toISOString(),
        scheduledEnd: newEnd.toISOString(),
        rescheduleReason: rescheduleReason.trim(),
      };

      const res = await axios.patch(
        `${API}/api/appointments/${apptToReschedule._id}/reschedule`,
        payload,
        getAuthHeaders()
      );
      if (res.data?.success) {
        showToast("Appointment rescheduled successfully!", "success");
        setRescheduleModalOpen(false);
        fetchAppointments();
      }
    } catch (err) {
      setRescheduleError(err.response?.data?.message || "Failed to reschedule appointment.");
    } finally {
      setSubmittingReschedule(false);
    }
  };

  // Format Helper
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatTimeOnly = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Filtered Appointments
  const filteredAppointments = appointments.filter((appt) => {
    if (!search || !search.trim()) return true;
    const q = search.trim().toLowerCase();
    const reqNum = appt.counsellingRequest?.requestNumber?.toLowerCase() || "";
    const cName = appt.counsellor?.name?.toLowerCase() || "";
    const cEmail = appt.counsellor?.email?.toLowerCase() || "";
    return reqNum.includes(q) || cName.includes(q) || cEmail.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg.text && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold transition animate-in slide-in-from-bottom duration-200 ${
            toastMsg.type === "error"
              ? "bg-rose-900 text-rose-100 border border-rose-700"
              : "bg-slate-900 text-white border border-slate-700"
          }`}
        >
          {toastMsg.type === "error" ? (
            <AlertCircle className="w-5 h-5 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Top Directorate Hero Banner */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-10 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-[#3baea0]/10 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#93e4c1]/40 border border-[#93e4c1] text-[#118a7e] text-xs font-bold">
            <CalendarDays className="w-4 h-4" />
            <span>Dedicated Consultation Scheduling Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1f6f78]">
            Counselling Appointments & Live Guidance
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Schedule personalized 1-on-1 advisory sessions with your assigned admissions officer. Lock meeting dates, select consultation channels (Phone, Video, In-Person), and review live counselling history.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => {
                setActiveTab("book");
                setBookedSuccessData(null);
              }}
              className="px-6 py-3 bg-[#3baea0] hover:bg-[#118a7e] text-white rounded-full text-xs font-bold transition shadow-md shadow-[#3baea0]/25 cursor-pointer flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book New Appointment</span>
            </button>

            <button
              onClick={() => setActiveTab("my-appointments")}
              className="px-5 py-3 bg-white hover:bg-[#dcf5eb] text-[#1f6f78] rounded-full text-xs font-bold transition border border-[#93e4c1]/60 cursor-pointer flex items-center gap-2 shadow-2xs"
            >
              <Calendar className="w-4 h-4 text-[#3baea0]" />
              <span>View Scheduled Sessions ({stats.scheduled})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Counter Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-3xl p-5 border border-[#93e4c1]/40 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Bookings</span>
            <div className="w-8 h-8 rounded-xl bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#1f6f78] font-mono">
            {stats.total || appointments.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Consultation history</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#93e4c1]/40 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3baea0]">Upcoming / Active</span>
            <div className="w-8 h-8 rounded-xl bg-[#dcf5eb] text-[#3baea0] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#118a7e] font-mono">
            {stats.scheduled}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Ready for consultation</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#93e4c1]/40 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Completed</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">
            {stats.completed}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Finished advisory sessions</div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#93e4c1]/40 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Rescheduled / Cancelled</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 font-mono">
            {(stats.rescheduled || 0) + (stats.cancelled || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Timing updates or closed</div>
        </div>
      </div>

      {/* Main Tab Navigation Header */}
      <div className="bg-white rounded-2xl border border-[#93e4c1]/50 p-2 sm:p-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setActiveTab("my-appointments");
              setBookedSuccessData(null);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "my-appointments"
                ? "bg-[#3baea0] text-white shadow-sm shadow-[#3baea0]/25"
                : "text-slate-600 hover:text-[#118a7e] hover:bg-[#dcf5eb]/50"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>My Appointments</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                activeTab === "my-appointments"
                  ? "bg-[#118a7e] text-white"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {appointments.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("book");
              setBookedSuccessData(null);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "book"
                ? "bg-[#3baea0] text-white shadow-sm shadow-[#3baea0]/25"
                : "text-slate-600 hover:text-[#118a7e] hover:bg-[#dcf5eb]/50"
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/student/counselling/assignments"
            className="px-3 py-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 rounded-xl border border-purple-200 transition flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">My Assigned Counsellors &rarr;</span>
          </Link>

          <button
            onClick={() => {
              fetchAppointments();
              if (activeTab === "book") fetchEligibleRequests();
            }}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: MY APPOINTMENTS LIST */}
      {/* ======================================================== */}
      {activeTab === "my-appointments" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by request # or counsellor name..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">All Statuses</option>
                <option value="scheduled">Scheduled</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Loading State */}
          {loadingAppts ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-600">Loading your scheduled appointments...</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            /* Empty State */
            <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-14 text-center shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                <CalendarDays className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {search || statusFilter !== "all"
                    ? "No Appointments Found Matching Filter"
                    : "No Counselling Appointments Scheduled Yet"}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {search || statusFilter !== "all"
                    ? "Try adjusting your search keywords or resetting the status dropdown filter."
                    : "Book a consultation slot with your assigned admissions officer to discuss NEET merit cutoff, choice-filling preferences, and college quotas."}
                </p>
              </div>

              {!search && statusFilter === "all" && (
                <button
                  onClick={() => {
                    setActiveTab("book");
                    setBookedSuccessData(null);
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/30 cursor-pointer inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Book First Appointment</span>
                </button>
              )}
            </div>
          ) : (
            /* Appointments Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAppointments.map((appt) => {
                const statusMeta = STATUS_CONFIG[appt.status] || STATUS_CONFIG.scheduled;
                const modeMeta = MODE_CONFIG[appt.mode] || MODE_CONFIG.video;
                const ModeIcon = modeMeta.icon;
                const isActionable = appt.status === "scheduled" || appt.status === "confirmed";

                return (
                  <div
                    key={appt._id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
                  >
                    {/* Top Row: Request Ref + Status */}
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black font-mono text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                            {appt.counsellingRequest?.requestNumber || "CR-REF"}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            AY {appt.counsellingRequest?.academicYear || "2026-27"} • {appt.counsellingRequest?.admissionLevel || "UG"}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                          <span>{statusMeta.label}</span>
                        </span>
                      </div>

                      {/* Middle: Date, Time & Mode */}
                      <div className="pt-3 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex flex-col items-center justify-center shrink-0 border border-slate-200">
                            <Calendar className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {formatDateTime(appt.scheduledStart)}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                              {formatTimeOnly(appt.scheduledStart)} &ndash; {formatTimeOnly(appt.scheduledEnd)} ({appt.timezone || "Asia/Kolkata"})
                            </p>
                          </div>
                        </div>

                        {/* Consultation Channel Badge */}
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${modeMeta.color}`}
                          >
                            <ModeIcon className="w-3.5 h-3.5" />
                            <span>{modeMeta.label}</span>
                          </span>

                          {appt.mode === "video" && appt.meetingLink && (
                            <a
                              href={appt.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg border border-indigo-200 transition"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Join Meeting</span>
                            </a>
                          )}

                          {appt.mode === "in_person" && appt.location && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[150px]">{appt.location}</span>
                            </span>
                          )}
                        </div>

                        {/* Assigned Counsellor Profile Box */}
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                            {(appt.counsellor?.name || "C").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {appt.counsellor?.name || "Assigned Officer"}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {appt.counsellor?.email || "Admissions Directorate"}
                            </p>
                          </div>
                          {appt.counsellor?.phone && (
                            <a
                              href={`tel:${appt.counsellor.phone}`}
                              className="p-1.5 bg-white hover:bg-slate-200 text-slate-600 rounded-lg border border-slate-200 transition"
                              title="Call Counsellor"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        {/* Reason / Reschedule Audit Note */}
                        {appt.status === "cancelled" && appt.cancellationReason && (
                          <div className="p-2.5 bg-rose-50/70 border border-rose-200 rounded-xl text-[11px] text-rose-800 flex items-start gap-2">
                            <Ban className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                            <span><strong>Reason:</strong> {appt.cancellationReason}</span>
                          </div>
                        )}

                        {appt.status === "rescheduled" && (
                          <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                            <Repeat className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span>This consultation slot was rescheduled to another session time.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/student/appointments/${appt._id}`}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>View Dossier</span>
                      </Link>

                      {isActionable && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenRescheduleModal(appt)}
                            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Repeat className="w-3.5 h-3.5" />
                            <span>Reschedule</span>
                          </button>

                          <button
                            onClick={() => handleOpenCancelModal(appt)}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: BOOK APPOINTMENT FORM */}
      {/* ======================================================== */}
      {activeTab === "book" && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Success Screen after Booking */}
          {bookedSuccessData ? (
            <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-12 text-center shadow-lg space-y-6 animate-in zoom-in-95 duration-200">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 ring-8 ring-emerald-50">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Appointment Scheduled
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  Consultation Confirmed!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Your appointment has been locked with your assigned admissions officer. You can review slot timings below or manage your session from My Appointments.
                </p>
              </div>

              {/* Appointment Summary Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-md mx-auto text-left space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-500">Request Reference</span>
                  <span className="text-xs font-bold font-mono text-indigo-700">
                    {bookedSuccessData.counsellingRequest?.requestNumber || "CR-REF"}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-500">Assigned Counsellor</span>
                  <span className="text-xs font-bold text-slate-900">
                    {bookedSuccessData.counsellor?.name || "Admissions Officer"}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-500">Scheduled Time</span>
                  <span className="text-xs font-bold text-slate-900">
                    {formatDateTime(bookedSuccessData.scheduledStart)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Consultation Channel</span>
                  <span className="text-xs font-bold capitalize text-slate-900">
                    {bookedSuccessData.mode?.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setActiveTab("my-appointments");
                    setBookedSuccessData(null);
                  }}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/30 cursor-pointer flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Go to My Appointments</span>
                </button>

                <button
                  onClick={() => {
                    setBookedSuccessData(null);
                    fetchEligibleRequests();
                  }}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Book Another Session
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookSubmit} className="space-y-6">
              {/* Form Card Header */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Book Counselling Consultation
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Select your active counselling request, verify your assigned admissions officer, and lock your convenient consultation slot.
                  </p>
                </div>

                {bookingError && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* ======================================================== */}
                {/* SECTION 1: SELECT COUNSELLING REQUEST */}
                {/* ======================================================== */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                    <span>1. Select Counselling Request *</span>
                    <span className="text-[11px] font-medium text-slate-400 lowercase">
                      must have an assigned counsellor
                    </span>
                  </label>

                  {loadingEligible ? (
                    <div className="p-8 bg-slate-50 rounded-2xl text-center text-xs font-bold text-slate-500">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-600" />
                      Loading your counselling requests...
                    </div>
                  ) : eligibleRequests.length === 0 ? (
                    <div className="p-6 bg-amber-50/70 border border-amber-200 rounded-2xl text-center space-y-3">
                      <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto" />
                      <div>
                        <p className="text-xs font-bold text-amber-900">No Counselling Requests Found</p>
                        <p className="text-[11px] text-amber-700 mt-0.5">
                          You need to submit a counselling request before booking an appointment.
                        </p>
                      </div>
                      <Link
                        href="/student/counselling"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Submit Counselling Request</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5">
                      {eligibleRequests.map((reqItem) => {
                        const isSelected = selectedRequestId === reqItem._id;
                        const hasCounsellor = reqItem.isCounsellorAssigned;

                        return (
                          <div
                            key={reqItem._id}
                            onClick={() => setSelectedRequestId(reqItem._id)}
                            className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                              isSelected
                                ? "bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20"
                                : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-black text-indigo-700">
                                  {reqItem.requestNumber}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  AY {reqItem.academicYear} • {reqItem.admissionLevel}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                {hasCounsellor ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                    <UserCheck className="w-3 h-3 text-emerald-600" />
                                    <span>Officer: {reqItem.assignedCounsellor?.name}</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    <span>Pending Counsellor Assignment</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <input
                              type="radio"
                              name="selectedRequestRadio"
                              checked={isSelected}
                              onChange={() => setSelectedRequestId(reqItem._id)}
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Warning if selected request has no counsellor */}
                  {selectedRequest && !isCounsellorAvailable && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900 mt-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold">A counsellor has not been assigned to your request yet.</p>
                        <p className="text-[11px] text-amber-800 leading-relaxed">
                          Your counselling request is queued in the Admissions Directorate. Once SuperAdmin or Admissions Desk assigns an officer, appointment booking will activate automatically.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ======================================================== */}
                {/* SECTION 2: ASSIGNED COUNSELLOR INFORMATION */}
                {/* ======================================================== */}
                {isCounsellorAvailable && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      2. Assigned Admissions Counsellor
                    </label>

                    <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-sm">
                          {(selectedRequest.assignedCounsellor?.name || "A").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              {selectedRequest.assignedCounsellor?.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 capitalize">
                              {selectedRequest.assignedCounsellor?.role || "Admissions Officer"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                            <span>{selectedRequest.assignedCounsellor?.email}</span>
                            {selectedRequest.assignedCounsellor?.phone && (
                              <span>• {selectedRequest.assignedCounsellor.phone}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Verified Officer</span>
                      </span>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* SECTION 3: DATE AND TIME */}
                {/* ======================================================== */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    3. Appointment Date & Time *
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                        Select Date
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={appointmentDate}
                        onChange={(e) => setAppointmentDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                        Start Time
                      </label>
                      <input
                        type="time"
                        required
                        value={startTime}
                        onChange={(e) => {
                          setStartTime(e.target.value);
                          // Auto set endTime to 30 mins later
                          const [h, m] = e.target.value.split(":").map(Number);
                          const d = new Date();
                          d.setHours(h, m + 30, 0);
                          const pad = (n) => String(n).padStart(2, "0");
                          setEndTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                        End Time
                      </label>
                      <input
                        type="time"
                        required
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                    <span>Standard consultation slot: <strong>30 minutes</strong></span>
                    <span className="font-mono">Timezone: <strong>Asia/Kolkata (IST)</strong></span>
                  </div>
                </div>

                {/* ======================================================== */}
                {/* SECTION 4: APPOINTMENT MODE */}
                {/* ======================================================== */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    4. Select Appointment Mode *
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(MODE_CONFIG).map(([key, config]) => {
                      const Icon = config.icon;
                      const isSelected = mode === key;

                      return (
                        <div
                          key={key}
                          onClick={() => setMode(key)}
                          className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                            isSelected
                              ? "bg-indigo-50/70 border-indigo-600 ring-2 ring-indigo-500/20"
                              : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${config.color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-900">{config.label}</h4>
                            <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                              {config.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Mode-specific optional inputs */}
                  {mode === "video" && (
                    <div className="pt-2 space-y-1">
                      <label className="text-xs font-semibold text-slate-600">
                        Meeting Link (Optional)
                      </label>
                      <input
                        type="url"
                        value={meetingLink}
                        onChange={(e) => setMeetingLink(e.target.value)}
                        placeholder="https://meet.google.com/xyz-abc-def (or counsellor will provide)"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                      <p className="text-[11px] text-slate-400">
                        If left blank, your assigned counsellor will attach their official video meeting room link before the session.
                      </p>
                    </div>
                  )}

                  {mode === "in_person" && (
                    <div className="pt-2 space-y-1">
                      <label className="text-xs font-semibold text-slate-600">
                        Location / Directorate Office (Optional)
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Central Medical Admissions Bureau, Room 402"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>
                  )}
                </div>

                {/* Submit Action */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("my-appointments")}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submittingBooking || !isCounsellorAvailable}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white transition flex items-center gap-2 shadow-md ${
                      submittingBooking || !isCounsellorAvailable
                        ? "bg-slate-400 cursor-not-allowed opacity-70"
                        : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30 cursor-pointer"
                    }`}
                  >
                    {submittingBooking ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Locking Appointment...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Book Appointment</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* CANCEL APPOINTMENT MODAL */}
      {/* ======================================================== */}
      {cancelModalOpen && apptToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle className="w-5 h-5" />
                <h3 className="text-sm font-bold text-slate-900">Cancel Appointment</h3>
              </div>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1">
              <p className="font-bold text-slate-900">
                {apptToCancel.counsellingRequest?.requestNumber} with {apptToCancel.counsellor?.name}
              </p>
              <p className="text-slate-500">
                {formatDateTime(apptToCancel.scheduledStart)}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Reason for cancellation *
              </label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Please state why you wish to cancel this session..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={submittingCancel || !cancelReason.trim()}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
              >
                {submittingCancel ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESCHEDULE APPOINTMENT MODAL */}
      {/* ======================================================== */}
      {rescheduleModalOpen && apptToReschedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-indigo-600">
                <Repeat className="w-5 h-5" />
                <h3 className="text-sm font-bold text-slate-900">Reschedule Consultation</h3>
              </div>
              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {rescheduleError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                {rescheduleError}
              </div>
            )}

            <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 text-xs flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">
                  {apptToReschedule.counsellingRequest?.requestNumber}
                </p>
                <p className="text-slate-500">
                  Counsellor: {apptToReschedule.counsellor?.name}
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-indigo-200">
                {apptToReschedule.mode?.replace("_", " ")}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  New Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    New Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={rescheduleStart}
                    onChange={(e) => {
                      setRescheduleStart(e.target.value);
                      const [h, m] = e.target.value.split(":").map(Number);
                      const d = new Date();
                      d.setHours(h, m + 30, 0);
                      const pad = (n) => String(n).padStart(2, "0");
                      setRescheduleEnd(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    New End Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={rescheduleEnd}
                    onChange={(e) => setRescheduleEnd(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Reschedule Reason (Optional)
                </label>
                <input
                  type="text"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="e.g. Academic conflict, timing preference..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReschedule}
                disabled={submittingReschedule}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {submittingReschedule ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Rescheduling...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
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

