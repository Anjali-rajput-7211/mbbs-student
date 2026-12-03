"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Headphones,
  ArrowLeft,
  ArrowRight,
  Phone,
  Video,
  Users,
  MessageSquare,
  BookOpen,
  Award,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  ShieldCheck,
  Loader2,
} from "lucide-react";

const API = "http://localhost:5000";

const ADMISSION_LEVELS = [
  { id: "UG", label: "Undergraduate (UG)", desc: "MBBS, BDS, BAMS, BHMS, B.Sc Nursing" },
  { id: "PG", label: "Postgraduate (PG)", desc: "MD, MS, MDS, DNB, Diploma" },
  { id: "Diploma", label: "Medical Diploma", desc: "Clinical & Paramedical Diplomas" },
  { id: "Doctorate", label: "Super Speciality", desc: "DM, M.Ch, Fellowship" },
  { id: "Other", label: "Other Programs", desc: "Allied Health, Research" },
];

const COUNSELLING_MODES = [
  {
    id: "phone",
    label: "Phone Consultation",
    desc: "Direct voice call with senior admissions counselor",
    icon: Phone,
    badge: "Most Popular",
  },
  {
    id: "video",
    label: "1-on-1 Video Session",
    desc: "Screen sharing for choice-filling matrix & college tour",
    icon: Video,
    badge: "Recommended",
  },
  {
    id: "in_person",
    label: "Directorate Visit",
    desc: "Face-to-face consultation at counselling center",
    icon: Users,
    badge: "On Campus",
  },
  {
    id: "chat",
    label: "Direct Chat",
    desc: "Instant text messaging with admissions advisor",
    icon: MessageSquare,
    badge: "Quick Query",
  },
];

export default function NewCounsellingRequestPage() {
  const router = useRouter();

  // Academic inputs
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [admissionLevel, setAdmissionLevel] = useState("UG");
  const [preferredStreams, setPreferredStreams] = useState([]);
  const [preferredCourses, setPreferredCourses] = useState([]);

  // Catalog data
  const [availableStreams, setAvailableStreams] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [availableExams, setAvailableExams] = useState([]);
  const [availableCounsellors, setAvailableCounsellors] = useState([]);
  const [preferredCounsellorId, setPreferredCounsellorId] = useState("");
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Preferred locations
  const [locations, setLocations] = useState([
    { city: "", state: "", country: "India" },
  ]);

  // Budget
  const [budgetMin, setBudgetMin] = useState("500000");
  const [budgetMax, setBudgetMax] = useState("2500000");
  const [budgetCurrency, setBudgetCurrency] = useState("INR");

  // Entrance exams
  const [entranceExams, setEntranceExams] = useState([
    {
      exam: "",
      score: "",
      percentile: "",
      rank: "",
      year: 2026,
    },
  ]);

  // Consultation mode & timing
  const [counsellingMode, setCounsellingMode] = useState("phone");
  const [preferredDate, setPreferredDate] = useState(() => {
    // Tomorrow at 11:00 AM default
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [priority, setPriority] = useState("normal");

  // State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch catalog options & pre-populate from student profile
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        const [streamsRes, coursesRes, examsRes, counsellorsRes] = await Promise.all([
          axios.get(`${API}/api/streams`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/courses`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/entrance-exams`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/counsellors`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
        ]);

        const streamList = streamsRes.data?.data || [];
        const courseList = coursesRes.data?.data || [];
        const examList = examsRes.data?.data || [];
        const counsellorList = counsellorsRes.data?.data || [];

        setAvailableStreams(streamList);
        setAvailableCourses(courseList);
        setAvailableExams(examList);
        setAvailableCounsellors(counsellorList);

        // Pre-populate candidate exam details from localStorage if available
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const u = JSON.parse(storedUser);
            const defaultExamId = examList[0]?._id || "";

            if (u.neetScore || u.neetRank || u.neetAllIndiaRank) {
              setEntranceExams([
                {
                  exam: defaultExamId,
                  score: u.neetScore ? String(u.neetScore) : "",
                  percentile: u.percentile ? String(u.percentile) : "",
                  rank: u.neetAllIndiaRank || u.neetRank ? String(u.neetAllIndiaRank || u.neetRank) : "",
                  year: 2026,
                },
              ]);
            } else if (defaultExamId) {
              setEntranceExams([
                {
                  exam: defaultExamId,
                  score: "",
                  percentile: "",
                  rank: "",
                  year: 2026,
                },
              ]);
            }
          } catch {}
        }
      } catch (err) {
        console.error("Error loading catalog:", err);
      } finally {
        setLoadingCatalog(false);
      }
    };

    fetchCatalog();
  }, []);

  // Location helpers
  const handleAddLocation = () => {
    setLocations([...locations, { city: "", state: "", country: "India" }]);
  };

  const handleRemoveLocation = (index) => {
    setLocations(locations.filter((_, idx) => idx !== index));
  };

  const handleLocationChange = (index, field, value) => {
    const updated = [...locations];
    updated[index][field] = value;
    setLocations(updated);
  };

  // Entrance exam helpers
  const handleAddExam = () => {
    const defaultExamId = availableExams[0]?._id || "";
    setEntranceExams([
      ...entranceExams,
      { exam: defaultExamId, score: "", percentile: "", rank: "", year: 2026 },
    ]);
  };

  const handleRemoveExam = (index) => {
    setEntranceExams(entranceExams.filter((_, idx) => idx !== index));
  };

  const handleExamChange = (index, field, value) => {
    const updated = [...entranceExams];
    updated[index][field] = value;
    setEntranceExams(updated);
  };

  // Stream toggle
  const toggleStream = (id) => {
    setPreferredStreams((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Course toggle
  const toggleCourse = (id) => {
    setPreferredCourses((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!academicYear) {
      setErrorMsg("Please provide the academic year.");
      return;
    }

    try {
      setSubmitting(true);

      // Clean payload matching schema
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
          min: Number(budgetMin) || 0,
          max: Number(budgetMax) || 0,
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
          timezone: "Asia/Kolkata",
        },
        source: "website",
        priority,
        preferredCounsellorId: preferredCounsellorId || undefined,
      };

      const res = await axios.post(`${API}/api/counselling-requests`, payload, getAuthHeaders());

      if (res.data?.success) {
        setSuccessMsg(
          `Counselling Request #${res.data.data.requestNumber} booked and advisor assigned successfully! Redirecting...`
        );
        setTimeout(() => {
          router.push("/student/counselling/assignments");
        }, 1200);
      }
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to submit counselling request. Please verify your session and form details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Back button & Title */}
      <div className="flex items-center justify-between">
        <Link
          href="/student/counselling"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Counselling Requests</span>
        </Link>
        <span className="text-xs bg-indigo-50 text-indigo-700 font-extrabold px-3 py-1 rounded-full border border-indigo-200">
          AY 2026–27 Cycle
        </span>
      </div>

      {/* Main Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Admission Directorate Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Schedule Admissions Counselling Session
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl">
            Fill in your preferred target streams, budget expectations, and entrance score details. A designated senior counselling officer will evaluate your profile and provide structured seat allotment guidance.
          </p>
        </div>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ========================================================= */}
        {/* SECTION 1: ACADEMIC FOCUS & TARGET LEVEL */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Academic Level & Cycle</h2>
              <p className="text-xs text-slate-500">Specify admission level and target academic year</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Academic Year *
              </label>
              <input
                type="text"
                required
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-2027"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
              >
                <option value="normal">Normal (Standard Processing)</option>
                <option value="high">High (Urgent Next Round)</option>
                <option value="low">Low (General Inquiry)</option>
              </select>
            </div>
          </div>

          {/* Admission Level Radio Cards */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Admission Level *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {ADMISSION_LEVELS.map((lvl) => {
                const isSelected = admissionLevel === lvl.id;
                return (
                  <div
                    key={lvl.id}
                    onClick={() => setAdmissionLevel(lvl.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                      isSelected
                        ? "bg-indigo-50 border-indigo-600 shadow-xs ring-1 ring-indigo-600"
                        : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{lvl.id}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-700 mt-1">{lvl.label}</p>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 line-clamp-2">{lvl.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Preferred Streams Chips */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Preferred Streams
              </label>
              <span className="text-[11px] text-slate-400">Select all that apply</span>
            </div>
            {loadingCatalog ? (
              <div className="text-xs text-slate-400">Loading academic streams...</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableStreams.map((stream) => {
                  const isChecked = preferredStreams.includes(stream._id);
                  return (
                    <button
                      type="button"
                      key={stream._id}
                      onClick={() => toggleStream(stream._id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        isChecked
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/80"
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                      <span>{stream.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preferred Courses Chips */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Preferred Courses
              </label>
              <span className="text-[11px] text-slate-400">Select target degrees</span>
            </div>
            {loadingCatalog ? (
              <div className="text-xs text-slate-400">Loading courses catalog...</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableCourses.map((course) => {
                  const isChecked = preferredCourses.includes(course._id);
                  return (
                    <button
                      type="button"
                      key={course._id}
                      onClick={() => toggleCourse(course._id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        isChecked
                          ? "bg-purple-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/80"
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                      <span>{course.name || course.code}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: PREFERRED LOCATIONS & BUDGET */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Geographic & Budget Envelope</h2>
              <p className="text-xs text-slate-500">Target medical hub states and annual tuition fee budget</p>
            </div>
          </div>

          {/* Locations Dynamic Row */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Preferred Locations (State / City / Country)
              </label>
              <button
                type="button"
                onClick={handleAddLocation}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Location</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {locations.map((loc, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="City (e.g. Bangalore, Delhi)"
                    value={loc.city}
                    onChange={(e) => handleLocationChange(idx, "city", e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="State (e.g. Karnataka, Maharashtra)"
                    value={loc.state}
                    onChange={(e) => handleLocationChange(idx, "state", e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="Country"
                    value={loc.country}
                    onChange={(e) => handleLocationChange(idx, "country", e.target.value)}
                    className="w-24 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                  {locations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLocation(idx)}
                      className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Budget Range */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Budget Range (Per Annum)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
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
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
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
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Currency</label>
                <select
                  value={budgetCurrency}
                  onChange={(e) => setBudgetCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="INR">INR (₹ Indian Rupee)</option>
                  <option value="USD">USD ($ US Dollar)</option>
                  <option value="EUR">EUR (€ Euro)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: ENTRANCE EXAM SCORES */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Entrance Exam Performance</h2>
                <p className="text-xs text-slate-500">Provide exam scores for exact percentile college matching</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddExam}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Exam</span>
            </button>
          </div>

          <div className="space-y-4">
            {entranceExams.map((ex, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Examination #{idx + 1}</span>
                  {entranceExams.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveExam(idx)}
                      className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Entrance Examination
                    </label>
                    <select
                      value={ex.exam}
                      onChange={(e) => handleExamChange(idx, "exam", e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="">-- Choose Exam --</option>
                      {availableExams.map((exam) => (
                        <option key={exam._id} value={exam._id}>
                          {exam.name} ({exam.code}) - Max: {exam.maxScore}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Obtained Score
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 645"
                      value={ex.score}
                      onChange={(e) => handleExamChange(idx, "score", e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Percentile (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 98.6"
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
                      placeholder="e.g. 4200"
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
        {/* SECTION 4: CONSULTATION MODE & APPOINTMENT TIMING */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              4
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Consultation Mode & Time Slot</h2>
              <p className="text-xs text-slate-500">Pick preferred channel and convenient appointment slot</p>
            </div>
          </div>

          {/* Mode Selection Cards */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Counselling Channel *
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
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                          {mode.badge}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900">{mode.label}</p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{mode.desc}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {isSelected ? "Selected" : "Select"}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timing & Timezone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Preferred Appointment Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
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
        {/* SECTION 5: COUNSELLOR ALLOCATION (CounsellingAssignment) */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              5
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Admissions Counsellor Allocation</h2>
              <p className="text-xs text-slate-500">
                Choose automated smart routing or select a dedicated admissions advisor
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Option 1: Automatic Routing */}
            <div
              onClick={() => setPreferredCounsellorId("")}
              className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                preferredCounsellorId === ""
                  ? "bg-purple-50/70 border-purple-600 shadow-xs ring-1 ring-purple-600"
                  : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      preferredCounsellorId === ""
                        ? "bg-purple-600 text-white"
                        : "bg-white text-slate-700 border border-slate-200"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                    Recommended
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900">Auto-Routing Assignment</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  The Directorate will automatically assign the best available specialist matching your target level and NEET score.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-purple-100/60 text-[11px] font-semibold text-purple-700">
                Mode: automatic
              </div>
            </div>

            {/* Option 2+: Specific Available Counsellors */}
            {availableCounsellors.map((c) => {
              const isSelected = preferredCounsellorId === c._id;
              return (
                <div
                  key={c._id}
                  onClick={() => setPreferredCounsellorId(c._id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-50/70 border-indigo-600 shadow-xs ring-1 ring-indigo-600"
                      : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-700 border border-slate-200"
                        }`}
                      >
                        {c.name ? c.name.charAt(0).toUpperCase() : "O"}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 capitalize">
                        {c.role || "Officer"}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{c.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{c.email}</p>
                    {c.phone && (
                      <p className="text-[10px] text-slate-400 mt-0.5">{c.phone}</p>
                    )}
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-semibold text-indigo-700">
                    Mode: manual selection
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Bar */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-indigo-400 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Directorate Verified Advisory</span>
            </div>
            <p className="text-sm font-bold text-white">Ready to submit counselling request?</p>
            <p className="text-xs text-slate-400">
              Your request will be assigned to a designated admission officer.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href="/student/counselling"
              className="flex-1 sm:flex-none text-center px-5 py-3 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <>
                  <span>Confirm Consultation Request</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

