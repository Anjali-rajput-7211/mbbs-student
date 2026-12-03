"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Headphones,
  PlusCircle,
  Search,
  Calendar,
  Clock,
  Phone,
  Video,
  Users,
  MessageSquare,
  MapPin,
  Award,
  Layers,
  BookOpen,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronRight,
  Filter,
  Sparkles,
  Info,
  X,
  Loader2,
  Trash2,
  Plus,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  FileText,
  CheckSquare,
  Crown,
  Lock,
  Unlock,
} from "lucide-react";

const API = "http://localhost:5000";

const STATUS_CONFIG = {
  new: { label: "New Request", bg: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  assigned: { label: "Assigned", bg: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  contact_pending: { label: "Contact Pending", bg: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  in_progress: { label: "In Progress", bg: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500" },
  recommendations_shared: { label: "Recommendations Ready", bg: "bg-teal-50 text-teal-700 border-teal-200", dot: "bg-teal-500" },
  converted: { label: "Converted / Admitted", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  closed: { label: "Closed", bg: "bg-slate-100 text-slate-700 border-slate-300", dot: "bg-slate-400" },
  cancelled: { label: "Cancelled", bg: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
};

const PRIORITY_CONFIG = {
  high: { label: "High", bg: "bg-rose-100 text-rose-800 border-rose-200" },
  normal: { label: "Normal", bg: "bg-slate-100 text-slate-700 border-slate-200" },
  low: { label: "Low", bg: "bg-slate-50 text-slate-500 border-slate-200" },
};

const COUNSELLING_MODES = [
  { id: "phone", label: "Phone Consultation", icon: Phone, desc: "Direct voice call with an admissions officer" },
  { id: "video", label: "1-on-1 Video Session", icon: Video, desc: "Screen sharing and live choice-filling guidance" },
  { id: "in_person", label: "In-Person Directorate", icon: Users, desc: "Face-to-face counselling at regional office" },
  { id: "chat", label: "Verified Chat Advisory", icon: MessageSquare, desc: "Asynchronous messaging and query resolution" },
];

export default function StudentCounsellingPage() {
  // Navigation: "form" (default) or "my-requests"
  const [activeTab, setActiveTab] = useState("form");

  // Form State
  const [academicYear, setAcademicYear] = useState("2026-27");
  const [admissionLevel, setAdmissionLevel] = useState("UG");
  const [preferredStreams, setPreferredStreams] = useState([]);
  const [preferredCourses, setPreferredCourses] = useState([]);
  const [locations, setLocations] = useState([{ city: "", state: "", country: "India" }]);
  const [budgetMin, setBudgetMin] = useState("500000");
  const [budgetMax, setBudgetMax] = useState("2500000");
  const [budgetCurrency, setBudgetCurrency] = useState("INR");
  const [entranceExams, setEntranceExams] = useState([{ exam: "", score: "", percentile: "", rank: "", year: 2026 }]);
  const [counsellingMode, setCounsellingMode] = useState("phone");
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  // Catalog data
  const [streamsList, setStreamsList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [examsList, setExamsList] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [submittedRequestNumber, setSubmittedRequestNumber] = useState(null);
  const [submittedRequestId, setSubmittedRequestId] = useState(null);

  // My Requests State
  const [myRequests, setMyRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [requestToCancel, setRequestToCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // My Counselling Cases / Sessions State
  const [mySessions, setMySessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDetailLoading, setSessionDetailLoading] = useState(false);

  // My Follow-ups State
  const [myFollowUps, setMyFollowUps] = useState([]);
  const [loadingFollowUps, setLoadingFollowUps] = useState(false);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch catalog data (Streams, Courses, Entrance Exams)
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        const [stRes, coRes, exRes] = await Promise.all([
          axios.get(`${API}/api/streams`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/courses`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/entrance-exams`).catch(() => ({ data: { data: [] } })),
        ]);

        setStreamsList(stRes.data?.data || []);
        setCoursesList(coRes.data?.data || []);
        const loadedExams = exRes.data?.data || [];
        setExamsList(loadedExams);

        if (loadedExams.length > 0) {
          setEntranceExams([{ exam: loadedExams[0]._id, score: "", percentile: "", rank: "", year: 2026 }]);
        }
      } catch (err) {
        console.error("Failed to load catalog data:", err);
      } finally {
        setLoadingCatalog(false);
      }
    };

    fetchCatalog();
  }, []);

  // 2. Fetch logged-in student's requests
  const fetchMyRequests = async () => {
    try {
      setLoadingRequests(true);
      const res = await axios.get(`${API}/api/counselling-requests/my-requests`, getAuthHeaders());
      if (res.data?.success) {
        setMyRequests(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch my counselling requests error:", err);
    } finally {
      setLoadingRequests(false);
    }
  };

  // 3. Fetch logged-in student's counselling cases / sessions
  const fetchMySessions = async () => {
    try {
      setLoadingSessions(true);
      const res = await axios.get(`${API}/api/counselling-sessions`, getAuthHeaders());
      if (res.data?.success) {
        setMySessions(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch my counselling sessions error:", err);
    } finally {
      setLoadingSessions(false);
    }
  };

  // 4. Fetch logged-in student's follow-up action items
  const fetchMyFollowUps = async () => {
    try {
      setLoadingFollowUps(true);
      const res = await axios.get(`${API}/api/follow-ups`, getAuthHeaders());
      if (res.data?.success) {
        setMyFollowUps(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch my follow-ups error:", err);
    } finally {
      setLoadingFollowUps(false);
    }
  };

  // 5. Inspect single case dossier
  const handleInspectSession = async (sessionId) => {
    try {
      setSessionDetailLoading(true);
      const res = await axios.get(`${API}/api/counselling-sessions/${sessionId}`, getAuthHeaders());
      if (res.data?.success) {
        setSelectedSession(res.data.data);
      }
    } catch (err) {
      console.error("Fetch case detail error:", err);
    } finally {
      setSessionDetailLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "my-requests") {
      fetchMyRequests();
    } else if (activeTab === "my-sessions") {
      fetchMySessions();
    } else if (activeTab === "my-followups") {
      fetchMyFollowUps();
    }
  }, [activeTab]);

  // Stream multi-select toggle
  const toggleStream = (streamId) => {
    setPreferredStreams((prev) =>
      prev.includes(streamId) ? prev.filter((id) => id !== streamId) : [...prev, streamId]
    );
  };

  // Course multi-select toggle
  const toggleCourse = (courseId) => {
    setPreferredCourses((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  // Locations add / remove
  const handleAddLocation = () => {
    setLocations((prev) => [...prev, { city: "", state: "", country: "India" }]);
  };

  const handleRemoveLocation = (index) => {
    if (locations.length > 1) {
      setLocations((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleLocationChange = (index, field, value) => {
    setLocations((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  // Entrance exams add / remove
  const handleAddExam = () => {
    const defaultExam = examsList[0]?._id || "";
    setEntranceExams((prev) => [
      ...prev,
      { exam: defaultExam, score: "", percentile: "", rank: "", year: 2026 },
    ]);
  };

  const handleRemoveExam = (index) => {
    if (entranceExams.length > 1) {
      setEntranceExams((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleExamChange = (index, field, value) => {
    setEntranceExams((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmittedRequestNumber(null);

    // Frontend Validations
    if (!academicYear || !academicYear.trim()) {
      setFormError("Please select or enter the academic year.");
      return;
    }

    if (!admissionLevel) {
      setFormError("Please select your target admission level.");
      return;
    }

    const minNum = Number(budgetMin);
    const maxNum = Number(budgetMax);

    if (minNum < 0 || maxNum < 0) {
      setFormError("Budget values cannot be negative.");
      return;
    }

    if (maxNum > 0 && minNum > maxNum) {
      setFormError("Minimum budget cannot exceed maximum budget.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        academicYear: academicYear.trim(),
        admissionLevel,
        preferredStreams,
        preferredCourses,
        preferredLocations: locations
          .map((loc) => ({
            city: loc.city.trim(),
            state: loc.state.trim(),
            country: loc.country.trim() || "India",
          }))
          .filter((loc) => loc.city || loc.state),
        budget: {
          min: minNum || 0,
          max: maxNum || 0,
          currency: budgetCurrency,
        },
        entranceExams: entranceExams
          .filter((ex) => ex.exam)
          .map((ex) => ({
            exam: ex.exam,
            score: ex.score !== "" ? Number(ex.score) : undefined,
            percentile: ex.percentile !== "" ? Number(ex.percentile) : undefined,
            rank: ex.rank !== "" ? Number(ex.rank) : undefined,
            year: Number(ex.year) || 2026,
          })),
        counsellingMode,
        preferredTime: {
          date: new Date(preferredDate),
          timezone: timezone || "Asia/Kolkata",
        },
      };

      const res = await axios.post(`${API}/api/counselling-requests`, payload, getAuthHeaders());

      if (res.data?.success) {
        const generatedNum = res.data.requestNumber || res.data.data?.requestNumber;
        const generatedId = res.data.data?._id || generatedNum;
        setSubmittedRequestNumber(generatedNum);
        setSubmittedRequestId(generatedId);
        // Refresh requests list in background
        fetchMyRequests();
      }
    } catch (err) {
      console.error("Submission error:", err);
      setFormError(err.response?.data?.message || "Failed to submit counselling request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form to book another
  const handleResetForm = () => {
    setSubmittedRequestNumber(null);
    setSubmittedRequestId(null);
    setFormError("");
    setPreferredStreams([]);
    setPreferredCourses([]);
    setLocations([{ city: "", state: "", country: "India" }]);
    setBudgetMin("500000");
    setBudgetMax("2500000");
  };

  // Student Cancel Request
  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!requestToCancel) return;
    try {
      setCancelling(true);
      const res = await axios.patch(
        `${API}/api/counselling-requests/${requestToCancel._id}/cancel`,
        { cancellationReason: cancelReason.trim() || "Cancelled by candidate" },
        getAuthHeaders()
      );
      if (res.data?.success) {
        setCancelModalOpen(false);
        setRequestToCancel(null);
        setCancelReason("");
        fetchMyRequests();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel request");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. Header Hero Banner */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-10 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#3baea0]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#93e4c1]/40 border border-[#93e4c1] text-[#118a7e] text-xs font-bold">
              <Headphones className="w-3.5 h-3.5" />
              <span>Official Admissions Directorate</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1f6f78]">
              Counselling Request Desk
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              Book a personalized 1-on-1 MBBS counselling consultation with certified admissions officers. Get tailored seat probabilities, quota analysis, and strategic choice-filling guidance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setActiveTab("form");
                setSubmittedRequestNumber(null);
              }}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "form"
                  ? "bg-[#3baea0] text-white shadow-md shadow-[#3baea0]/25"
                  : "bg-white hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book Consultation</span>
            </button>
            <button
              onClick={() => setActiveTab("my-requests")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "my-requests"
                  ? "bg-[#3baea0] text-white shadow-md shadow-[#3baea0]/25"
                  : "bg-white hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>My Requests</span>
            </button>
            <button
              onClick={() => setActiveTab("my-sessions")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "my-sessions"
                  ? "bg-[#3baea0] text-white shadow-md shadow-[#3baea0]/25"
                  : "bg-white hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Counselling Cases</span>
            </button>
            <button
              onClick={() => setActiveTab("my-followups")}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "my-followups"
                  ? "bg-[#3baea0] text-white shadow-md shadow-[#3baea0]/25"
                  : "bg-white hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Follow-ups</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Navigation Pill Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-3xl border border-[#93e4c1]/50 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab("form")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              activeTab === "form"
                ? "bg-[#3baea0] text-white shadow-xs"
                : "bg-[#dcf5eb]/40 text-[#1f6f78] hover:bg-[#dcf5eb]"
            }`}
          >
            Counselling Request Form
          </button>
          <button
            onClick={() => setActiveTab("my-requests")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "my-requests"
                ? "bg-[#3baea0] text-white shadow-xs"
                : "bg-[#dcf5eb]/40 text-[#1f6f78] hover:bg-[#dcf5eb]"
            }`}
          >
            <span>Requests</span>
            {myRequests.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-current font-bold">
                {myRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("my-sessions")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "my-sessions"
                ? "bg-[#3baea0] text-white shadow-xs"
                : "bg-[#dcf5eb]/40 text-[#1f6f78] hover:bg-[#dcf5eb]"
            }`}
          >
            <span>Counselling Cases</span>
            {mySessions.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-current font-bold">
                {mySessions.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("my-followups")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "my-followups"
                ? "bg-[#3baea0] text-white shadow-xs"
                : "bg-[#dcf5eb]/40 text-[#1f6f78] hover:bg-[#dcf5eb]"
            }`}
          >
            <span>Follow-ups</span>
            {myFollowUps.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-current font-bold">
                {myFollowUps.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/student/appointments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 transition"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>My Appointments &rarr;</span>
          </Link>
          <Link
            href="/student/counselling/assignments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border border-purple-200 transition"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Assigned Counsellors &rarr;</span>
          </Link>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: COUNSELLING REQUEST FORM */}
      {/* ======================================================== */}
      {activeTab === "form" && (
        <div className="space-y-6">
          {/* Success Submission Screen */}
          {submittedRequestNumber ? (
            <div className="bg-white rounded-3xl border border-emerald-200/90 p-8 sm:p-12 text-center shadow-lg space-y-6">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 ring-8 ring-emerald-50">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Request Confirmed & Recorded
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  Counselling Consultation Booked!
                </h2>
                <p className="text-sm text-slate-600">
                  Your request has been submitted to the Admissions Directorate and saved in the system. An admissions officer will review your choices and reach out.
                </p>
              </div>

              {/* Request Number Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-md mx-auto text-center space-y-1">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Your Unique Request Number
                </p>
                <p className="text-2xl sm:text-3xl font-black text-indigo-700 font-mono tracking-wider">
                  {submittedRequestNumber}
                </p>
                <p className="text-[11px] text-slate-400">
                  Please quote this reference number during all consultations
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                <Link
                  href={`/student/counselling-results/${submittedRequestId || submittedRequestNumber}`}
                  className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-md shadow-indigo-600/30 cursor-pointer flex items-center gap-2"
                >
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>Access Counselling Results</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={`/student/premium-plans?requestId=${submittedRequestId || submittedRequestNumber}`}
                  className="px-5 py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Upgrade to Premium Plan</span>
                </Link>
                <button
                  onClick={() => setActiveTab("my-requests")}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>My Requests List</span>
                </button>
                <button
                  onClick={handleResetForm}
                  className="px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Book Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Validation Error Banner */}
              {formError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                  <button type="button" onClick={() => setFormError("")} className="p-1 text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ========================================================= */}
              {/* SECTION A: ACADEMIC INFORMATION */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    A
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Academic Information</h2>
                    <p className="text-xs text-slate-500">Provide the academic cycle and target degree level</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Academic Year */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Academic Year *
                    </label>
                    <select
                      required
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    >
                      <option value="2026-27">AY 2026–27 (Current Admissions)</option>
                      <option value="2027-28">AY 2027–28 (Advance Planning)</option>
                      <option value="2025-26">AY 2025–26 (Previous Cycle)</option>
                    </select>
                  </div>

                  {/* Admission Level */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Admission Level *
                    </label>
                    <select
                      required
                      value={admissionLevel}
                      onChange={(e) => setAdmissionLevel(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    >
                      <option value="UG">UG (Undergraduate - MBBS, BDS, BAMS)</option>
                      <option value="PG">PG (Postgraduate - MD, MS, MDS, DNB)</option>
                      <option value="Diploma">Diploma (Clinical & Para-Clinical)</option>
                      <option value="Doctorate">Doctorate (DM, MCh, Super-Specialty)</option>
                      <option value="Other">Other Medical Studies</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ========================================================= */}
              {/* SECTION B: PREFERRED STREAMS AND COURSES */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm">
                    B
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Preferred Streams & Courses</h2>
                    <p className="text-xs text-slate-500">Select streams and degree programs you are aiming for</p>
                  </div>
                </div>

                {loadingCatalog ? (
                  <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                    <span>Loading academic catalog from database...</span>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Streams Multi-Select */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Preferred Streams
                        </label>
                        <span className="text-[11px] text-slate-500">
                          {preferredStreams.length} selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {streamsList.map((st) => {
                          const isSelected = preferredStreams.includes(st._id);
                          return (
                            <button
                              key={st._id}
                              type="button"
                              onClick={() => toggleStream(st._id)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                                isSelected
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              {st.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Courses Multi-Select */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Preferred Degree Courses
                        </label>
                        <span className="text-[11px] text-slate-500">
                          {preferredCourses.length} selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {coursesList.map((c) => {
                          const isSelected = preferredCourses.includes(c._id);
                          return (
                            <button
                              key={c._id}
                              type="button"
                              onClick={() => toggleCourse(c._id)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                                isSelected
                                  ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              {c.name} {c.code ? `(${c.code})` : ""}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ========================================================= */}
              {/* SECTION C: PREFERRED LOCATIONS */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                      C
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Preferred Locations</h2>
                      <p className="text-xs text-slate-500">Specify target cities, states, or country preferences</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddLocation}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Location</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {locations.map((loc, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 bg-slate-50/80 rounded-2xl border border-slate-200">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="City (e.g. New Delhi, Mumbai)"
                          value={loc.city}
                          onChange={(e) => handleLocationChange(idx, "city", e.target.value)}
                          className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="State (e.g. Delhi, Maharashtra)"
                          value={loc.state}
                          onChange={(e) => handleLocationChange(idx, "state", e.target.value)}
                          className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="text"
                          placeholder="Country"
                          value={loc.country}
                          onChange={(e) => handleLocationChange(idx, "country", e.target.value)}
                          className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      {locations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLocation(idx)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl self-end sm:self-center transition cursor-pointer"
                          title="Remove Location"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ========================================================= */}
              {/* SECTION D: BUDGET */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                    D
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Budget Range</h2>
                    <p className="text-xs text-slate-500">Provide approximate annual fee tolerance for private/deemed seats</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Min Budget */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Minimum Budget
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="0"
                        placeholder="500000"
                        value={budgetMin}
                        onChange={(e) => setBudgetMin(e.target.value)}
                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Max Budget */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Maximum Budget
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="0"
                        placeholder="2500000"
                        value={budgetMax}
                        onChange={(e) => setBudgetMax(e.target.value)}
                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Currency
                    </label>
                    <select
                      value={budgetCurrency}
                      onChange={(e) => setBudgetCurrency(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="INR">INR (₹ Indian Rupee)</option>
                      <option value="USD">USD ($ US Dollar)</option>
                      <option value="EUR">EUR (€ Euro)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ========================================================= */}
              {/* SECTION E: ENTRANCE EXAM DETAILS */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm">
                      E
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Entrance Exam Details</h2>
                      <p className="text-xs text-slate-500">Submit exam scores for precise cutoff and rank-based matching</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddExam}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Exam</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {entranceExams.map((ex, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">Exam Record #{idx + 1}</span>
                        {entranceExams.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveExam(idx)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg text-xs flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Entrance Exam *
                          </label>
                          <select
                            value={ex.exam}
                            onChange={(e) => handleExamChange(idx, "exam", e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                          >
                            <option value="">-- Choose Exam --</option>
                            {examsList.map((examObj) => (
                              <option key={examObj._id} value={examObj._id}>
                                {examObj.name} ({examObj.code || "NEET"})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Score / Marks
                          </label>
                          <input
                            type="number"
                            placeholder="e.g. 680"
                            value={ex.score}
                            onChange={(e) => handleExamChange(idx, "score", e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Percentile
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="99.4"
                            value={ex.percentile}
                            onChange={(e) => handleExamChange(idx, "percentile", e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            All India Rank (AIR)
                          </label>
                          <input
                            type="number"
                            placeholder="1450"
                            value={ex.rank}
                            onChange={(e) => handleExamChange(idx, "rank", e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ========================================================= */}
              {/* SECTION F: COUNSELLING PREFERENCES */}
              {/* ========================================================= */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-sm">
                    F
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Counselling Preferences</h2>
                    <p className="text-xs text-slate-500">Pick preferred channel and convenient appointment slot</p>
                  </div>
                </div>

                {/* Counselling Mode Cards */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Counselling Mode *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {COUNSELLING_MODES.map((mode) => {
                      const Icon = mode.icon;
                      const isSelected = counsellingMode === mode.id;
                      return (
                        <div
                          key={mode.id}
                          onClick={() => setCounsellingMode(mode.id)}
                          className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                            isSelected
                              ? "bg-indigo-50 border-indigo-600 shadow-xs ring-1 ring-indigo-600"
                              : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                  isSelected ? "bg-indigo-600 text-white" : "bg-white text-slate-700 border border-slate-200"
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                            </div>
                            <p className="text-xs font-bold text-slate-900">{mode.label}</p>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{mode.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Date & Timezone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Preferred Date & Time *
                    </label>
                    <input
                      required
                      type="datetime-local"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Timezone
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Asia/Kolkata (Indian Standard Time, UTC+5:30)"
                      className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* ========================================================= */}
              {/* SECTION G: SUBMIT BUTTON & CONTROLS */}
              {/* ========================================================= */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-indigo-400 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verified Admissions Directorate Processing</span>
                  </div>
                  <p className="text-sm font-bold text-white">Ready to book your consultation?</p>
                  <p className="text-xs text-slate-400">
                    Your request will be assigned a unique tracking number and routed to senior admissions staff.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Validating & Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Counselling Request</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: MY COUNSELLING REQUESTS */}
      {/* ======================================================== */}
      {activeTab === "my-requests" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Counselling Requests</h2>
              <p className="text-xs text-slate-500">Track submitted consultation bookings and active guidance status</p>
            </div>
            <button
              onClick={fetchMyRequests}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition border border-slate-200 cursor-pointer"
              title="Refresh"
            >
              <Loader2 className={`w-3.5 h-3.5 ${loadingRequests ? "animate-spin text-indigo-600" : ""}`} />
            </button>
          </div>

          {loadingRequests ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-600">Loading your counselling requests...</p>
            </div>
          ) : myRequests.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto text-indigo-600">
                <Headphones className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No Counselling Requests Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You haven't submitted any counselling consultation requests yet.
              </p>
              <button
                onClick={() => setActiveTab("form")}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Submit Your First Request
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Request #</th>
                    <th className="py-3.5 px-4">Academic Year</th>
                    <th className="py-3.5 px-4">Admission Level</th>
                    <th className="py-3.5 px-4">Submitted Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Priority</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {myRequests.map((req) => {
                    const statusConf = STATUS_CONFIG[req.status] || STATUS_CONFIG.new;
                    const priorityConf = PRIORITY_CONFIG[req.priority] || PRIORITY_CONFIG.normal;

                    return (
                      <tr key={req._id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                          {req.requestNumber}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          {req.academicYear}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                            {req.admissionLevel}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          {new Date(req.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold border ${statusConf.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusConf.dot}`}></span>
                            {statusConf.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded-md font-semibold border ${priorityConf.bg}`}>
                            {priorityConf.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/student/counselling-results/${req._id}`}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold transition flex items-center gap-1 border border-indigo-200"
                            >
                              <Crown className="w-3.5 h-3.5 text-amber-500" />
                              <span>Results</span>
                            </Link>
                            <button
                              onClick={() => setSelectedRequest(req)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition cursor-pointer"
                            >
                              View Details
                            </button>
                            {!["closed", "cancelled"].includes(req.status) && (
                              <button
                                onClick={() => {
                                  setRequestToCancel(req);
                                  setCancelReason("");
                                  setCancelModalOpen(true);
                                }}
                                className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold border border-rose-200 transition cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: VIEW STUDENT OWN REQUEST DETAILS */}
      {/* ======================================================== */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-mono">
                    {selectedRequest.requestNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Submitted on {new Date(selectedRequest.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Status and Priority Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Current Status</span>
                  <span className="font-bold text-slate-800 capitalize">{selectedRequest.status}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Priority</span>
                  <span className="font-bold text-slate-800 capitalize">{selectedRequest.priority}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Academic Year</span>
                  <span className="font-bold text-indigo-600">{selectedRequest.academicYear}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Level</span>
                  <span className="font-bold text-purple-600">{selectedRequest.admissionLevel}</span>
                </div>
              </div>

              {/* Consultation Channel & Slot */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
                  Consultation Preferences
                </span>
                <div className="flex flex-wrap items-center gap-4 text-slate-700">
                  <div>
                    Channel: <b className="capitalize">{selectedRequest.counsellingMode?.replace("_", " ")}</b>
                  </div>
                  {selectedRequest.preferredTime?.date && (
                    <div>
                      Slot: <b>{new Date(selectedRequest.preferredTime.date).toLocaleString("en-IN")}</b>
                    </div>
                  )}
                </div>
              </div>

              {/* Budget */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px] mb-1">
                  Budget Consideration
                </span>
                <p className="font-semibold text-slate-800">
                  ₹{Number(selectedRequest.budget?.min || 0).toLocaleString("en-IN")} — ₹{Number(selectedRequest.budget?.max || 0).toLocaleString("en-IN")}{" "}
                  <span className="text-slate-500 font-normal">({selectedRequest.budget?.currency || "INR"})</span>
                </p>
              </div>

              {/* Preferred Streams & Courses */}
              <div className="space-y-2">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Preferred Streams:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.preferredStreams?.length > 0 ? (
                      selectedRequest.preferredStreams.map((s) => (
                        <span key={s._id} className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg font-medium border border-indigo-100">
                          {s.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">None specified</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Preferred Courses:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.preferredCourses?.length > 0 ? (
                      selectedRequest.preferredCourses.map((c) => (
                        <span key={c._id} className="px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-lg font-medium border border-purple-100">
                          {c.name} {c.code ? `(${c.code})` : ""}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">None specified</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Entrance Exams */}
              {selectedRequest.entranceExams?.length > 0 && (
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">Entrance Exam Records:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedRequest.entranceExams.map((ex, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-0.5">
                        <div className="font-bold text-slate-800">{ex.exam?.name || "Exam"}</div>
                        <div className="text-slate-600">
                          {ex.score != null && <span>Score: <b>{ex.score}</b> </span>}
                          {ex.percentile != null && <span>({ex.percentile}%) </span>}
                          {ex.rank != null && <span className="font-mono font-bold">AIR #{ex.rank}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned Counsellor Info */}
              {selectedRequest.activeAssignment && (
                <div className="p-3.5 bg-purple-50 border border-purple-100 rounded-xl space-y-1">
                  <span className="font-bold text-purple-700 uppercase tracking-wider block text-[10px]">
                    Assigned Admissions Counsellor
                  </span>
                  <div className="font-bold text-slate-900">
                    {selectedRequest.activeAssignment.counsellor?.name}
                  </div>
                  <div className="text-slate-600">
                    {selectedRequest.activeAssignment.counsellor?.email} {selectedRequest.activeAssignment.counsellor?.phone ? `• ${selectedRequest.activeAssignment.counsellor.phone}` : ""}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: MY COUNSELLING CASES (SESSIONS) */}
      {/* ======================================================== */}
      {activeTab === "my-sessions" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Counselling Cases</h2>
              <p className="text-xs text-slate-500">
                Track long-running admissions engagement cases, linked advisory meetings, notes, and progress
              </p>
            </div>
            <button
              onClick={fetchMySessions}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition border border-slate-200 cursor-pointer"
              title="Refresh"
            >
              <Loader2 className={`w-3.5 h-3.5 ${loadingSessions ? "animate-spin text-indigo-600" : ""}`} />
            </button>
          </div>

          {loadingSessions ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-600">Loading your counselling cases...</p>
            </div>
          ) : mySessions.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto text-purple-600">
                <Layers className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No Active Counselling Cases Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Once an admissions counsellor is assigned to your request, your official counselling case will be opened here.
              </p>
              <button
                onClick={() => setActiveTab("form")}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Book a Consultation
              </button>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mySessions.map((cs) => {
                  const statusColors = {
                    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
                    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
                    on_hold: "bg-amber-50 text-amber-700 border-amber-200",
                    completed: "bg-purple-50 text-purple-700 border-purple-200",
                    closed: "bg-slate-100 text-slate-700 border-slate-300",
                    cancelled: "bg-rose-50 text-rose-700 border-rose-200",
                  };

                  return (
                    <div
                      key={cs._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition space-y-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {cs.sessionNumber}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${
                            statusColors[cs.status] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {cs.status?.replace("_", " ")}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{cs.title}</h4>
                        {cs.description && (
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{cs.description}</p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Counsellor</span>
                          <span className="font-semibold text-slate-800 truncate block">
                            {cs.counsellor?.name || "Assigned Officer"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Started</span>
                          <span className="text-slate-600">
                            {cs.startedAt ? new Date(cs.startedAt).toLocaleDateString("en-IN") : "Active"}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            <span>{cs.appointmentsCount || 0} meetings</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-purple-500" />
                            <span>{cs.notesCount || 0} notes</span>
                          </span>
                        </div>
                        <button
                          onClick={() => handleInspectSession(cs._id)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <span>Case Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MY FOLLOW-UPS & ACTION ITEMS */}
      {/* ======================================================== */}
      {activeTab === "my-followups" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Action Items & Follow-ups</h2>
              <p className="text-xs text-slate-500">
                Action tasks, document verifications, callbacks, and appointments scheduled by your counselling team
              </p>
            </div>
            <button
              onClick={fetchMyFollowUps}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition border border-slate-200 cursor-pointer"
              title="Refresh"
            >
              <Loader2 className={`w-3.5 h-3.5 ${loadingFollowUps ? "animate-spin text-indigo-600" : ""}`} />
            </button>
          </div>

          {loadingFollowUps ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-600">Loading your follow-up tasks...</p>
            </div>
          ) : myFollowUps.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600">
                <CheckSquare className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">All Action Items Clear!</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have no pending follow-up tasks or document requests at this moment.
              </p>
            </div>
          ) : (
            <div className="p-5 space-y-3">
              {myFollowUps.map((task) => {
                const isOverdue = task.status === "overdue" || (task.status === "pending" && new Date(task.dueAt) < new Date());
                const isDone = task.status === "completed";

                return (
                  <div
                    key={task._id}
                    className={`rounded-2xl border p-4.5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isDone
                        ? "bg-slate-50 border-slate-200 opacity-75"
                        : isOverdue
                        ? "bg-rose-50/40 border-rose-200"
                        : "bg-white border-slate-200 hover:border-indigo-300 shadow-xs"
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                          {task.type}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                            task.priority === "urgent" || task.priority === "high"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {task.priority} Priority
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                            isDone
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : isOverdue
                              ? "bg-rose-100 text-rose-800 border-rose-200 font-extrabold animate-pulse"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {isDone ? "Completed" : isOverdue ? "Overdue" : "Pending"}
                        </span>
                      </div>

                      <h4 className={`text-sm font-bold ${isDone ? "line-through text-slate-500" : "text-slate-900"}`}>
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Due: {task.dueAt ? new Date(task.dueAt).toLocaleString("en-IN") : "No due date"}</span>
                        </span>
                        {task.assignedTo && (
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                            <span>Assigned to: {task.assignedTo.name || "Admissions Officer"}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {task.outcome && (
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-xs text-emerald-900 max-w-xs">
                        <span className="font-bold block text-[10px] uppercase text-emerald-700">Completion Note</span>
                        {task.outcome}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CASE DOSSIER DETAIL INSPECTOR */}
      {/* ======================================================== */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700">{selectedSession.sessionNumber}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                      {selectedSession.status?.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedSession.title}</h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Counsellor Profile */}
              {selectedSession.counsellor && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                    {(selectedSession.counsellor.name || "C").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Designated Counsellor</span>
                    <div className="text-sm font-bold text-slate-900">{selectedSession.counsellor.name}</div>
                    <div className="text-xs text-slate-500">{selectedSession.counsellor.email}</div>
                  </div>
                </div>
              )}

              {/* Linked Appointments */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Scheduled Meetings ({selectedSession.appointments?.length || 0})</span>
                </h4>
                {selectedSession.appointments?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedSession.appointments.map((apt) => (
                      <div key={apt._id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-800">
                            {new Date(apt.scheduledStart).toLocaleString("en-IN")} ({apt.mode})
                          </div>
                          <div className="text-[11px] text-slate-500">Status: {apt.status}</div>
                        </div>
                        <Link
                          href={`/student/appointments/${apt._id}`}
                          className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
                        >
                          View Appointment
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No appointments booked yet under this case.</p>
                )}
              </div>

              {/* Linked Guidance Notes */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-purple-500" />
                  <span>Counselling Notes & Shared Guidance ({selectedSession.notes?.length || 0})</span>
                </h4>
                {selectedSession.notes?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedSession.notes.map((n) => (
                      <div key={n._id} className="p-3 bg-purple-50/40 rounded-xl border border-purple-100 text-xs space-y-1">
                        <div className="font-bold text-slate-900">{n.title}</div>
                        <div className="text-slate-600 whitespace-pre-wrap">{n.content}</div>
                        <div className="text-[10px] text-slate-400">Recorded: {new Date(n.createdAt).toLocaleDateString("en-IN")}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No notes shared yet.</p>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CANCEL REQUEST */}
      {/* ======================================================== */}
      {cancelModalOpen && requestToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <AlertCircle className="w-5 h-5" />
              <span>Cancel Counselling Request</span>
            </div>
            <p className="text-xs text-slate-600">
              Are you sure you want to cancel request <b>{requestToCancel.requestNumber}</b>?
            </p>
            <form onSubmit={handleCancelSubmit} className="space-y-3">
              <textarea
                required
                rows={2}
                placeholder="Reason for cancellation..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-rose-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Keep Active
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition"
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
