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
  const [devOtp, setDevOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const qEmail = searchParams.get("email");
    if (qEmail) setEmail(qEmail);

    const qOtp = searchParams.get("otp");
    let storedOtp = "";
    try {
      storedOtp = sessionStorage.getItem("lastOtp") || "";
    } catch {}

    const resolvedOtp = qOtp || storedOtp;
    if (resolvedOtp) {
      setDevOtp(resolvedOtp);
      setOtp(resolvedOtp);
    }
  }, [searchParams]);

  const handleResend = async () => {
    if (!email.trim()) {
      setErrorMsg("Please enter your registered email address first.");
      return;
    }
    try {
      setResending(true);
      setErrorMsg("");
      let res;
      try {
        res = await axios.post(`${API}/api/auth/resend-otp`, { email: email.trim().toLowerCase() });
      } catch (err) {
        if (err.response?.status === 404) {
          res = await axios.post(`${API}/resend-otp`, { email: email.trim().toLowerCase() });
        } else {
          throw err;
        }
      }
      if (res.data?.success) {
        setSuccessMsg(res.data.message || "Fresh verification code generated!");
        if (res.data.otpPreview) {
          setDevOtp(res.data.otpPreview);
          setOtp(res.data.otpPreview);
          try {
            sessionStorage.setItem("lastOtp", res.data.otpPreview);
          } catch {}
        }
      } else {
        setErrorMsg(res.data?.message || "Failed to resend code.");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Could not resend OTP code.");
    } finally {
      setResending(false);
    }
  };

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

      {/* Dev / Quick Verification Code Notice */}
      {devOtp && (
        <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-amber-900 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-800">Generated Verification Code:</span>
            <button
              type="button"
              onClick={() => setOtp(devOtp)}
              className="px-2.5 py-0.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition cursor-pointer"
            >
              Auto-fill
            </button>
          </div>
          <div className="font-mono text-center text-xl font-black text-amber-900 tracking-widest py-1 bg-amber-100/70 rounded-xl">
            {devOtp}
          </div>
          <p className="text-[11px] text-amber-700 text-center">
            (You can also use standard development test code <code className="font-bold font-mono">123456</code>)
          </p>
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

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            disabled={resending || loading}
            onClick={handleResend}
            className="text-xs text-[#5B5CE2] hover:text-[#4338ca] font-bold hover:underline cursor-pointer disabled:opacity-50"
          >
            {resending ? "Generating new code..." : "Resend Verification Code"}
          </button>
          <button
            type="button"
            onClick={() => setOtp("123456")}
            className="text-[11px] text-slate-500 hover:text-slate-800 font-medium hover:underline cursor-pointer"
            title="Use standard development test code"
          >
            Use Test Code (123456)
          </button>
        </div>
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
