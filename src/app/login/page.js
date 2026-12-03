"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GraduationCap, Mail, Lock, ArrowRight, AlertCircle, Info, Loader2 } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionExpired = searchParams?.get("session") === "expired";

  // 1. Clean form state with NO prefilled values
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 2. Submit login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both registered email and password.");
      return;
    }

    try {
      setLoading(true);

      // Primary login endpoint (with fallback like admin)
      let res;
      try {
        res = await axios.post(`${API}/api/auth/login`, {
          email: email.trim().toLowerCase(),
          password: password,
        });
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/login`, {
            email: email.trim().toLowerCase(),
            password: password,
          });
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        const token = res.data.token;
        const user = res.data.user || res.data.data;

        // Save to localStorage like admin
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Redirect directly to dashboard as requested
        router.push("/dashboard");
      } else {
        setErrorMsg(res.data?.message || "Invalid credentials. Please verify your email and password.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg(
        err.response?.data?.message || "Failed to sign in. Please check credentials or network connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#e8f8f2] to-[#b9eed8] border border-[#93e4c1]/50 p-6 sm:p-10 lg:p-12 shadow-sm relative overflow-hidden w-full max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Doctor Portrait & Health Flourish (As Requested) */}
        <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col items-center justify-center space-y-4">
          <div className="relative w-full max-w-sm mx-auto group">
            <div className="rounded-[32px] overflow-hidden shadow-2xl border-4 border-white/90 bg-gradient-to-b from-white/40 to-[#93e4c1]/20">
              <img
                src="/images/doctor_hero.jpg"
                alt="Doctor with stethoscope"
                className="w-full h-auto max-h-[360px] object-cover object-top hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="absolute -bottom-3 right-3 bg-white/95 backdrop-blur-md border border-[#93e4c1] px-3.5 py-1.5 rounded-2xl shadow-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
              <span className="text-[11px] font-black text-[#1f6f78]">Verified Medical Directorate</span>
            </div>
          </div>
          {/* 3 Quick Trust Metric Badges */}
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

        {/* Right Column: White Sign-In Card (As Requested) */}
        <div className="lg:col-span-6 order-1 lg:order-2 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/80 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#93e4c1]/30 text-[#118a7e] text-xs font-bold uppercase tracking-wider mb-1 border border-[#93e4c1]">
              <span className="w-2 h-2 rounded-full bg-[#3baea0] animate-pulse" />
              <span>AY 2026–27 Candidate Desk</span>
            </div>
            <h1 className="text-2xl font-black text-[#1f6f78] tracking-tight">Candidate Sign In</h1>
            <p className="text-xs text-slate-500 font-medium">
              Enter your registered credentials to access your admissions console.
            </p>
          </div>

          {sessionExpired && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>Your session has expired. Please sign in again with your credentials.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <input type="text" name="fake_username_remember" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
            <input type="password" name="fake_password_remember" style={{ display: "none" }} tabIndex={-1} autoComplete="new-password" />

            <div>
              <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                Registered Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  name="email"
                  autoComplete="off"
                  placeholder="Enter registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider">
                  Password *
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:border-[#3baea0] focus:bg-white focus:outline-hidden font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#3baea0]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
            <span>Don&apos;t have a counselling account? </span>
            <Link href="/signup" className="font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline">
              Register Here
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<div className="text-slate-400 text-xs">Loading sign-in form...</div>}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
