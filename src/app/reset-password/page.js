"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Lock, Mail, KeyRound, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

const API = "http://localhost:5000";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const qEmail = searchParams.get("email");
    if (qEmail) setEmail(qEmail);
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword: password,
        password: password,
      };

      let res;
      try {
        res = await axios.post(`${API}/api/auth/reset-password`, payload);
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/reset`, payload);
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        setSuccessMsg("Password reset successfully! Redirecting to login...");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        setErrorMsg(res.data?.message || "Failed to reset password. Check OTP.");
      }
    } catch (err) {
      console.error("Reset error:", err);
      setErrorMsg(
        err.response?.data?.message || "Invalid OTP code or request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-[#111A33]">Reset Password</h1>
        <p className="text-xs text-[#8491A7]">
          Enter your verification code and choose a new password.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
            Verification OTP Code *
          </label>
          <input
            type="text"
            required
            placeholder="6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm font-mono font-bold text-[#111A33] focus:border-[#5B5CE2] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
            New Password *
          </label>
          <input
            type="password"
            required
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1">
            Confirm New Password *
          </label>
          <input
            type="password"
            required
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating Password...</span>
            </>
          ) : (
            <>
              <span>Update Password & Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-[#8491A7]">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 font-bold text-[#5B5CE2] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<div className="text-center p-8 text-xs text-[#8491A7]">Loading form...</div>}>
          <ResetPasswordContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
