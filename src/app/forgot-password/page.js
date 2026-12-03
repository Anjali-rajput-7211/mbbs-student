"use client";

import React, { useState } from "react";
import axios from "axios";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Loader2, KeyRound } from "lucide-react";

const API = "http://localhost:5000";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email.trim()) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      let res;
      try {
        res = await axios.post(`${API}/api/auth/forgot-password`, { email: email.trim().toLowerCase() });
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/forget`, { email: email.trim().toLowerCase() });
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        setSuccessMsg(res.data.message || "OTP code sent to your registered email address.");
        if (res.data.otpPreview) {
          setDevOtp(res.data.otpPreview);
          try {
            sessionStorage.setItem("lastOtp", res.data.otpPreview);
          } catch {}
        }
      } else {
        setErrorMsg(res.data?.message || "Failed to initiate password reset.");
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      setErrorMsg(
        err.response?.data?.message || "Unable to send reset code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4fbf9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md bg-white rounded-[32px] border border-[#93e4c1]/50 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#dcf5eb] text-[#3baea0] flex items-center justify-center mx-auto border border-[#93e4c1]">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-[#1f6f78] tracking-tight">Forgot Password?</h1>
            <p className="text-xs text-[#118a7e] font-medium leading-relaxed">
              Enter your registered candidate email to receive a password recovery verification code.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] text-xs text-[#118a7e] space-y-1">
                <div className="flex items-center gap-2 font-bold text-[#1f6f78]">
                  <CheckCircle2 className="w-4 h-4 text-[#3baea0]" />
                  <span>Code Generated</span>
                </div>
                <p>{successMsg}</p>
              </div>

              {devOtp && (
                <div className="p-4 rounded-2xl bg-[#dcf5eb]/60 border border-[#93e4c1] text-xs text-[#118a7e] space-y-1 text-center">
                  <p className="font-extrabold text-[#1f6f78]">Your Password Reset Code:</p>
                  <div className="font-mono text-2xl font-black text-[#1f6f78] tracking-widest py-1 bg-white/80 rounded-xl border border-[#93e4c1]/60">
                    {devOtp}
                  </div>
                  <p className="text-[11px] text-[#118a7e] font-medium">(Standard test code: 123456)</p>
                </div>
              )}

              <Link
                href={`/reset-password?email=${encodeURIComponent(email.trim())}&otp=${encodeURIComponent(devOtp || "")}`}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold transition shadow-md shadow-[#3baea0]/25 cursor-pointer active:scale-95"
              >
                <span>Enter Code & Set New Password</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1f6f78] uppercase tracking-wider mb-1.5">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-2xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none font-medium transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold transition cursor-pointer shadow-md shadow-[#3baea0]/25 active:scale-95 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-2 text-center text-xs text-slate-500 font-medium">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Candidate Sign In</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
