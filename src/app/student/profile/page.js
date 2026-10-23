"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  User,
  Award,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";

const API = "http://localhost:5000";

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    gender: "male",
    dob: "",
    category: "General",
    city: "",
    state: "",
    tenthBoard: "",
    tenthPercentage: "",
    twelfthBoard: "",
    twelfthPercentage: "",
    neetRollNumber: "",
    neetScore: "",
    neetAirRank: "",
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // 1. Fetch Profile Data
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/getMyProfile`, getAuthHeaders());
      if (res.data && res.data.success) {
        const d = res.data.data;
        setUser(d);
        const p = d.profile || {};
        const ex = p.entranceExam || {};
        const ac = p.academicDetails || {};

        setFormData({
          name: d.name || "",
          phone: d.phone || "",
          gender: d.gender || p.gender || "male",
          dob: p.dob ? new Date(p.dob).toISOString().split("T")[0] : "",
          category: d.category || p.category || "General",
          city: p.city || "",
          state: p.state || "",
          tenthBoard: ac.tenth?.board || "",
          tenthPercentage: ac.tenth?.percentage || "",
          twelfthBoard: ac.twelfth?.board || "",
          twelfthPercentage: ac.twelfth?.percentage || "",
          neetRollNumber: ex.rollNumber || d.neetRollNumber || "",
          neetScore: ex.score || d.neetScore || "",
          neetAirRank: ex.airRank || d.neetAirRank || "",
        });
      }
    } catch (err) {
      console.error("Fetch profile error:", err);
      setMessage({ type: "error", text: "Failed to load candidate profile." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 2. Save Profile Updates
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user?._id) return;

    try {
      setSaving(true);
      setMessage(null);

      const updatePayload = {
        name: formData.name,
        phone: formData.phone,
        gender: formData.gender,
        dob: formData.dob || undefined,
        category: formData.category,
        city: formData.city,
        state: formData.state,
        neetRollNumber: formData.neetRollNumber,
        neetScore: formData.neetScore ? Number(formData.neetScore) : undefined,
        neetAllIndiaRank: formData.neetAirRank ? Number(formData.neetAirRank) : undefined,
        academicDetails: {
          tenth: {
            board: formData.tenthBoard,
            percentage: formData.tenthPercentage ? Number(formData.tenthPercentage) : undefined,
          },
          twelfth: {
            board: formData.twelfthBoard,
            percentage: formData.twelfthPercentage ? Number(formData.twelfthPercentage) : undefined,
            stream: "PCB",
          },
        },
      };

      const res = await axios.put(
        `${API}/updateStudent/${user._id}`,
        updatePayload,
        getAuthHeaders()
      );

      if (res.data && res.data.success) {
        setMessage({ type: "success", text: "Profile details updated successfully!" });
        fetchProfile();
      } else {
        setMessage({ type: "info", text: res.data?.message || "Profile submitted." });
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setMessage({
          type: "info",
          text: "Profile is currently locked under active counselling review. Contact helpdesk for amendments.",
        });
      } else {
        setMessage({
          type: "error",
          text: err.response?.data?.message || "Failed to update profile.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#111A33] text-white flex items-center justify-center font-bold text-xl">
            {user?.name ? user.name.charAt(0).toUpperCase() : "C"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#111A33]">{user?.name || "Candidate"}</h1>
              {user?.isVerified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified
                </span>
              ) : (
                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                  Pending Verification
                </span>
              )}
            </div>
            <p className="text-xs text-[#8491A7] mt-0.5">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={fetchProfile}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE4F0] text-xs font-bold text-[#25334D] hover:border-[#5B5CE2] transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#5B5CE2]" />
          <span>Refresh</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : message.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* 1. NEET Details */}
        <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE4F0]">
            <Award className="w-4 h-4 text-[#5B5CE2]" />
            <h2 className="text-sm font-bold text-[#111A33]">NEET UG 2026 Examination</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                NEET Roll Number
              </label>
              <input
                type="text"
                name="neetRollNumber"
                placeholder="2601098765"
                value={formData.neetRollNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-mono font-bold text-[#111A33]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                Score (out of 720)
              </label>
              <input
                type="number"
                name="neetScore"
                placeholder="650"
                value={formData.neetScore}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-mono font-bold text-[#111A33]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                All India Rank (AIR)
              </label>
              <input
                type="number"
                name="neetAirRank"
                placeholder="1500"
                value={formData.neetAirRank}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-mono font-bold text-[#111A33]"
              />
            </div>
          </div>
        </div>

        {/* 2. Personal Info */}
        <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE4F0]">
            <User className="w-4 h-4 text-[#5B5CE2]" />
            <h2 className="text-sm font-bold text-[#111A33]">Personal & Domicile Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              >
                <option value="General">General (UR)</option>
                <option value="OBC">OBC-NCL</option>
                <option value="EWS">GEN-EWS</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
                State
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* 3. Academic Details */}
        <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[#DCE4F0]">
            <BookOpen className="w-4 h-4 text-[#5B5CE2]" />
            <h2 className="text-sm font-bold text-[#111A33]">Academic Qualifications</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F5F8FC] rounded-2xl border border-[#DCE4F0] space-y-2">
              <span className="text-xs font-bold text-[#111A33] block">10th Class</span>
              <input
                type="text"
                name="tenthBoard"
                placeholder="Board Name"
                value={formData.tenthBoard}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-xl text-xs"
              />
              <input
                type="number"
                name="tenthPercentage"
                placeholder="Percentage %"
                value={formData.tenthPercentage}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-xl text-xs"
              />
            </div>

            <div className="p-4 bg-[#F5F8FC] rounded-2xl border border-[#DCE4F0] space-y-2">
              <span className="text-xs font-bold text-[#111A33] block">12th Class (PCB)</span>
              <input
                type="text"
                name="twelfthBoard"
                placeholder="Board Name"
                value={formData.twelfthBoard}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-xl text-xs"
              />
              <input
                type="number"
                name="twelfthPercentage"
                placeholder="PCB Percentage %"
                value={formData.twelfthPercentage}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold shadow-md shadow-[#5B5CE2]/25 cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
