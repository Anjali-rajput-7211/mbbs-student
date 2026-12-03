"use client";

import React, { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GraduationCap, ArrowRight, AlertCircle, CheckCircle2, Loader2, User, Mail, Phone, Lock } from "lucide-react";

const API = "http://localhost:5000";

export default function SignUpPage() {
  const router = useRouter();

  // 1. Clean form state with NO pre-filled values
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "18",
    gender: "male",
    category: "General",
    password: "",
    confirmPassword: "",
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

  // 2. Submit Registration (no NEET fields requested)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMsg("Please fill in all required personal information fields.");
      return;
    }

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
        age: Number(formData.age) || 18,
        gender: formData.gender,
        category: formData.category,
        password: formData.password,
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
        setSuccessMsg(res.data.message || "Registration successful! Redirecting...");
        if (res.data.otpPreview) {
          try {
            sessionStorage.setItem("lastOtp", res.data.otpPreview);
          } catch {}
        }
        setTimeout(() => {
          if (res.data.requiresOtp) {
            const otpParam = res.data.otpPreview ? `&otp=${encodeURIComponent(res.data.otpPreview)}` : "";
            router.push(`/verify-email?email=${encodeURIComponent(formData.email.trim())}${otpParam}`);
          } else {
            router.push("/login");
          }
        }, 1200);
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
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#e8f8f2] to-[#b9eed8] border border-[#93e4c1]/50 p-6 sm:p-10 lg:p-12 shadow-sm relative overflow-hidden w-full max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Doctor Graphic & Trust Metrics (As Requested) */}
            <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-center justify-center space-y-5">
              <img
                src="/medical_doctor.svg"
                alt="Doctor with stethoscope"
                className="w-full max-h-[360px] object-contain drop-shadow-md"
              />

              {/* 3 Trust Badges */}
              <div className="grid grid-cols-3 gap-2.5 w-full max-w-md">
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">700+</p>
                  <p className="text-[10px] text-slate-600 font-bold">Institutions</p>
                </div>
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">150,000+</p>
                  <p className="text-[10px] text-slate-600 font-bold">Candidates</p>
                </div>
                <div className="bg-white/90 backdrop-blur-xs border border-[#93e4c1]/50 rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">100%</p>
                  <p className="text-[10px] text-slate-600 font-bold">NMC Verified</p>
                </div>
              </div>
            </div>

            {/* Right Column: White Registration Card (As Requested) */}
            <div className="lg:col-span-7 order-1 lg:order-2 bg-white rounded-3xl border border-white/80 p-6 sm:p-8 shadow-xl space-y-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#93e4c1]/30 text-[#118a7e] text-xs font-bold uppercase tracking-wider mb-1 border border-[#93e4c1]">
                  <span className="w-2 h-2 rounded-full bg-[#3baea0] animate-pulse" />
                  <span>Central Admissions 2026–27</span>
                </div>
                <h1 className="text-2xl font-black text-[#1f6f78] tracking-tight">Candidate Registration</h1>
                <p className="text-xs text-slate-500 font-medium">
                  Create your candidate profile for Centralized MBBS Counselling.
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

              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
                {/* Anti-autofill dummy fields for Chrome/Edge */}
                <input type="text" name="fake_username_remember" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
                <input type="password" name="fake_password_remember" style={{ display: "none" }} tabIndex={-1} autoComplete="new-password" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Candidate Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        name="name"
                        autoComplete="off"
                        placeholder="Candidate full name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        name="email"
                        autoComplete="off"
                        placeholder="Email address"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Mobile Phone *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        name="phone"
                        autoComplete="off"
                        placeholder="10-digit mobile"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                    >
                      <option value="General">General (UR)</option>
                      <option value="OBC">OBC-NCL</option>
                      <option value="EWS">GEN-EWS</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>
                </div>

                {/* Passwords */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        name="password"
                        autoComplete="new-password"
                        placeholder="Min 6 characters"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        name="confirmPassword"
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#3baea0]/30 transition cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Registering Candidate...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Candidate Registration</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
                <span>Already have a counselling account? </span>
                <Link href="/login" className="font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline">
                  Sign In Here
                </Link>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
