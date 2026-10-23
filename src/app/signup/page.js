"use client";

import React, { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GraduationCap, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

const API = "http://localhost:5000";

export default function SignUpPage() {
  const router = useRouter();

  // 1. Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    gender: "male",
    category: "General",
    neetRollNumber: "",
    neetScore: "",
    neetAllIndiaRank: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 2. Submit Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
        gender: formData.gender,
        category: formData.category,
        neetRollNumber: formData.neetRollNumber.trim(),
        neetScore: formData.neetScore ? Number(formData.neetScore) : undefined,
        neetAllIndiaRank: formData.neetAllIndiaRank ? Number(formData.neetAllIndiaRank) : undefined,
      };

      let res;
      try {
        res = await axios.post(`${API}/api/auth/register`, payload);
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/register`, payload);
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        setSuccessMsg(res.data.message || "Registration successful! Redirecting to login...");
        setTimeout(() => {
          if (res.data.requiresOtp) {
            router.push(`/verify-email?email=${encodeURIComponent(formData.email.trim())}`);
          } else {
            router.push("/login");
          }
        }, 1500);
      } else {
        setErrorMsg(res.data?.message || "Registration failed.");
      }
    } catch (err) {
      console.error("Signup error:", err);
      setErrorMsg(
        err.response?.data?.message || "Registration failed. Please check inputs."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-xl bg-white rounded-3xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xl space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center mx-auto font-bold">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-[#111A33]">Candidate Registration</h1>
            <p className="text-xs text-[#8491A7]">
              Create candidate profile for Centralized MBBS Counselling 2026.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  required
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  name="email"
                  placeholder="student@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  name="phone"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                >
                  <option value="General">General (UR)</option>
                  <option value="OBC">OBC-NCL</option>
                  <option value="EWS">GEN-EWS</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>
            </div>

            {/* NEET details */}
            <div className="bg-[#F5F8FC] p-4 rounded-2xl border border-[#DCE4F0] space-y-3">
              <span className="text-xs font-bold text-[#111A33] block">
                NEET UG 2026 Details
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#8491A7] mb-1">
                    NEET Roll No
                  </label>
                  <input
                    type="text"
                    name="neetRollNumber"
                    placeholder="2601098765"
                    value={formData.neetRollNumber}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#8491A7] mb-1">
                    Score (Max 720)
                  </label>
                  <input
                    type="number"
                    name="neetScore"
                    placeholder="650"
                    value={formData.neetScore}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#8491A7] mb-1">
                    Rank (AIR)
                  </label>
                  <input
                    type="number"
                    name="neetAllIndiaRank"
                    placeholder="1200"
                    value={formData.neetAllIndiaRank}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white border border-[#DCE4F0] rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  name="password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#5B5CE2]/25 transition cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-[#8491A7]">
            <span>Already registered? </span>
            <Link href="/login" className="font-bold text-[#5B5CE2] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
