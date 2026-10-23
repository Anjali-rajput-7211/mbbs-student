"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail, CheckCircle2, AlertCircle, Loader2, ShieldCheck, ArrowRight } from "lucide-react";

const API = "http://localhost:5000";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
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

    if (!email.trim() || !otp.trim()) {
      setErrorMsg("Please enter both email and verification code.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      };

      let res;
      try {
        res = await axios.post(`${API}/api/auth/verify-otp`, payload);
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/verify-otp`, payload);
        } else {
          throw err;
        }
      }

      if (res.data && res.data.success) {
        setSuccessMsg("Email verified successfully! You may now sign in.");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        setErrorMsg(res.data?.message || "Invalid or expired OTP code.");
      }
    } catch (err) {
      console.error("Verify OTP error:", err);
      setErrorMsg(
        err.response?.data?.message || "Verification failed. Check the OTP code."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-[#111A33]">Verify Candidate Email</h1>
        <p className="text-xs text-[#8491A7]">
          Enter the 6-digit verification code sent to your registered email address.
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
            6-Digit Verification Code *
          </label>
          <input
            type="text"
            required
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full text-center tracking-widest py-3 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-lg font-mono font-bold text-[#111A33] focus:border-[#5B5CE2] focus:outline-hidden"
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
              <span>Verifying Code...</span>
            </>
          ) : (
            <>
              <span>Verify & Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-[#8491A7]">
        <span>Already verified? </span>
        <Link href="/login" className="font-bold text-[#5B5CE2] hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<div className="text-center p-8 text-xs text-[#8491A7]">Loading form...</div>}>
          <VerifyEmailContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
