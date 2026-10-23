"use client";

import React, { useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GraduationCap, Mail, Lock, ArrowRight, AlertCircle, Loader2 } from "lucide-react";

const API = "http://localhost:5000";

export default function LoginPage() {
  const router = useRouter();

  // 1. Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 2. Submit login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both email and password.");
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

        // Redirect to dashboard
        router.push("/student/dashboard");
      } else {
        setErrorMsg(res.data?.message || "Invalid login credentials.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg(
        err.response?.data?.message || "Failed to connect to authentication server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center mx-auto font-bold">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-[#111A33]">Candidate Sign In</h1>
            <p className="text-xs text-[#8491A7]">
              Enter your registered email and password to access your counselling portal.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider mb-1.5">
                Registered Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8491A7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#25334D] uppercase tracking-wider">
                  Password *
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-[#5B5CE2] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8491A7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden font-medium"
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

          <div className="pt-2 text-center text-xs text-[#8491A7]">
            <span>Don't have an account? </span>
            <Link href="/signup" className="font-bold text-[#5B5CE2] hover:underline">
              Register Here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
