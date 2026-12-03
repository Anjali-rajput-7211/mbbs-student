"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Award,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function CreateApplicationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const preselectedCollegeId = searchParams.get("collegeId") || "";
  const preselectedUniversityId = searchParams.get("universityId") || "";

  // Dropdowns state
  const [universities, setUniversities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [streams, setStreams] = useState([]);

  // Selections
  const [selectedUniversity, setSelectedUniversity] = useState(preselectedUniversityId);
  const [selectedCollege, setSelectedCollege] = useState(preselectedCollegeId);
  const [selectedDegree, setSelectedDegree] = useState("");
  const [selectedStream, setSelectedStream] = useState("");

  // Student inputs
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [neetRollNumber, setNeetRollNumber] = useState("");
  const [neetScore, setNeetScore] = useState("");
  const [neetRank, setNeetRank] = useState("");
  const [category, setCategory] = useState("General");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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

  // 1. Fetch academic dropdown data
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoading(true);

        // Prepopulate student from localStorage
        const stored = typeof window !== "undefined" ? localStorage.getItem("user") : null;
        if (stored) {
          try {
            const u = JSON.parse(stored);
            if (u.name) setStudentName(u.name);
            if (u.email) setStudentEmail(u.email);
            if (u.phone) setStudentPhone(u.phone);
            if (u.neetRollNumber) setNeetRollNumber(u.neetRollNumber);
            if (u.neetScore) setNeetScore(String(u.neetScore));
            if (u.category) setCategory(u.category);
          } catch {}
        }

        const [resUni, resCol, resDeg, resStr] = await Promise.all([
          axios.get(`${API}/api/universities`),
          axios.get(`${API}/api/colleges`),
          axios.get(`${API}/api/degrees`),
          axios.get(`${API}/api/streams`),
        ]);

        if (resUni.data?.success) {
          const list = resUni.data.data || [];
          setUniversities(list);
          if (!selectedUniversity && list.length > 0) setSelectedUniversity(list[0]._id);
        }
        if (resCol.data?.success) {
          const list = resCol.data.data || [];
          setColleges(list);
          if (!selectedCollege && list.length > 0) setSelectedCollege(list[0]._id);
        }
        if (resDeg.data?.success) {
          const list = resDeg.data.data || [];
          setDegrees(list);
          if (list.length > 0) setSelectedDegree(list[0]._id);
        }
        if (resStr.data?.success) {
          const list = resStr.data.data || [];
          setStreams(list);
          if (list.length > 0) setSelectedStream(list[0]._id);
        }
      } catch (err) {
        console.error("Fetch options error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, []);

  // 2. Submit Application
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!selectedUniversity || !selectedCollege || !selectedDegree || !selectedStream) {
      setErrorMsg("Please select University, College, Degree, and Stream.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        university: selectedUniversity,
        college: selectedCollege,
        degree: selectedDegree,
        stream: selectedStream,
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim().toLowerCase(),
        studentPhone: studentPhone.trim(),
        neetRollNumber: neetRollNumber.trim(),
        neetScore: neetScore ? Number(neetScore) : undefined,
        neetRank: neetRank ? Number(neetRank) : undefined,
        category: category,
      };

      let res;
      try {
        res = await axios.post(`${API}/api/applications`, payload, getAuthHeaders());
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/addApplication`, payload, getAuthHeaders());
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        setSuccessMsg("Application submitted successfully! Redirecting...");
        setTimeout(() => {
          router.push("/student/applications");
        }, 1200);
      } else {
        setErrorMsg(res.data?.message || "Failed to submit application.");
      }
    } catch (err) {
      console.error("Submit error:", err);
      setErrorMsg(
        err.response?.data?.message || "Error submitting counselling application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Curved Mint Hero Header matching HealthPlus Medical UI */}
      <div className="rounded-[32px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm flex items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href="/student/applications"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#118a7e] hover:bg-[#3baea0] hover:text-white transition shadow-2xs border border-[#93e4c1]/50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to List</span>
            </Link>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1f6f78] tracking-tight">
            Create Choice Application
          </h1>
          <p className="text-xs text-[#118a7e] font-medium leading-relaxed">
            Submit your priority preferences: University → Medical College → Degree → Stream.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2.5 font-medium">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] text-xs text-[#118a7e] flex items-center gap-2.5 font-bold">
          <CheckCircle2 className="w-4 h-4 text-[#3baea0] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Academic Hierarchy */}
        <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-full bg-[#93e4c1]/30 text-[#118a7e] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-[#1f6f78]">1. Select College & Course</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                University *
              </label>
              <select
                required
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs text-slate-800 font-medium focus:bg-white focus:border-[#3baea0] outline-none transition"
              >
                <option value="">Select University</option>
                {universities.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Medical College *
              </label>
              <select
                required
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs text-slate-800 font-medium focus:bg-white focus:border-[#3baea0] outline-none transition"
              >
                <option value="">Select College</option>
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.code ? `[${c.code}]` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Degree *
              </label>
              <select
                required
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs text-slate-800 font-medium focus:bg-white focus:border-[#3baea0] outline-none transition"
              >
                <option value="">Select Degree</option>
                {degrees.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Stream *
              </label>
              <select
                required
                value={selectedStream}
                onChange={(e) => setSelectedStream(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs text-slate-800 font-medium focus:bg-white focus:border-[#3baea0] outline-none transition"
              >
                <option value="">Select Stream</option>
                {streams.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Candidate Details */}
        <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-full bg-[#93e4c1]/30 text-[#118a7e] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-[#1f6f78]">2. Candidate NEET Standing & Category</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                NEET Roll No *
              </label>
              <input
                type="text"
                required
                placeholder="2601098765"
                value={neetRollNumber}
                onChange={(e) => setNeetRollNumber(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Score (Max 720) *
              </label>
              <input
                type="number"
                required
                placeholder="650"
                value={neetScore}
                onChange={(e) => setNeetScore(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                AIR Rank
              </label>
              <input
                type="number"
                placeholder="1500"
                value={neetRank}
                onChange={(e) => setNeetRank(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Applicant Name *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs font-bold text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs font-bold text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none transition"
              >
                <option value="General">General (UR)</option>
                <option value="OBC">OBC-NCL</option>
                <option value="EWS">GEN-EWS</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/student/applications"
            className="px-6 py-2.5 rounded-full bg-white hover:bg-[#dcf5eb] text-xs font-bold text-[#1f6f78] border border-[#93e4c1]/60 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer active:scale-95 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Choice...</span>
              </>
            ) : (
              <>
                <span>Submit Application</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateApplicationPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-slate-400">Loading form...</div>}>
      <CreateApplicationContent />
    </Suspense>
  );
}
