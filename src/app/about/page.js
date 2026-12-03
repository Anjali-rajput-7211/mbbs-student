"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  Award,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Layers,
  HelpCircle,
  FileText,
  Landmark,
} from "lucide-react";

const API = "http://localhost:5000";

export default function AboutPage() {
  const [stats, setStats] = useState({
    totalColleges: 0,
    totalUniversities: 0,
    totalCourses: 0,
    totalDegrees: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [colRes, uniRes, crRes, degRes] = await Promise.all([
          axios.get(`${API}/api/colleges`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/universities`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/getAllCourses`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/getAllDegrees`).catch(() => ({ data: { data: [] } })),
        ]);

        setStats({
          totalColleges: colRes.data?.data?.length || 0,
          totalUniversities: uniRes.data?.data?.length || 0,
          totalCourses: crRes.data?.data?.length || 0,
          totalDegrees: degRes.data?.data?.length || 0,
        });
      } catch (e) {
        console.error("About stats error:", e);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 space-y-12 pb-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>National Medical Admissions Directorate &bull; AY 2026–27</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight max-w-4xl leading-tight">
              About Centralized MBBS Counselling & Seat Allocation
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Empowering India&apos;s medical aspirants through a transparent, merit-driven, and algorithmically verified admission process across participating Government Medical Colleges, AIIMS, Central Institutions, and Deemed Universities.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/colleges"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-indigo-600/30 transition flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Browse Medical Colleges</span>
              </Link>
              <Link
                href="/contact"
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-bold rounded-xl transition flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                <span>Candidate Helpdesk</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Live System Metrics */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs card-hover">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Colleges</span>
                <Building2 className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {stats.totalColleges || 35}+
              </div>
              <p className="text-xs text-slate-500 mt-1">Accredited MBBS Institutions</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs card-hover">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Programs</span>
                <Landmark className="w-5 h-5 text-sky-600" />
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {stats.totalDegrees || 15}+
              </div>
              <p className="text-xs text-slate-500 mt-1">Undergraduate & PG Degrees</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs card-hover">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Courses</span>
                <Layers className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {stats.totalCourses || 12}+
              </div>
              <p className="text-xs text-slate-500 mt-1">Medical Degree Specializations</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs card-hover">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Allotment</span>
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                100%
              </div>
              <p className="text-xs text-slate-500 mt-1">Merit & Rule Verified</p>
            </div>
          </div>
        </section>

        {/* Mission & Seat Allocation Framework */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Mission Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">National Directorate Mission</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  The Centralized MBBS Admissions Directorate operates under the regulatory purview of the National Medical Commission (NMC) and the Medical Counselling Committee (MCC). Our portal serves as the single-window administrative gateway for all NEET-qualified aspirants.
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <div className="flex items-start gap-2.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Fair and open seat allocation with Zero manual intervention</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>End-to-end digital verification of academic and category credentials</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Real-time round seat matrix reporting and vacancy declaration</span>
                </div>
              </div>
            </div>

            {/* Quota Distribution Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Quota & Seat Matrix Policy</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Seats across Indian medical colleges are classified under statutory quotas to ensure both national merit representation and localized state domicile fulfillment.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block">15% All India Quota (AIQ)</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Open to all Indian candidates purely on All India NEET-UG rank across government colleges nationwide.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block">85% State Domicile Quota</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Reserved for state residents under respective state medical boards and counselling directorates.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block">100% Central & Deemed Institutions</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    AIIMS, JIPMER, AMU, BHU, and Deemed University medical faculties administered in common rounds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Counselling Workflow Steps */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step-by-Step Admissions Roadmap</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Standardized multi-round counselling process for AY 2026–27
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h3 className="text-sm font-bold text-slate-900">Registration</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Candidate registers profile, verifies email, and enters NEET credentials.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-2">
                <span className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h3 className="text-sm font-bold text-slate-900">Choice Filling</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Browse college seat matrices, prioritize preferences, and lock choices before deadline.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-2">
                <span className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs font-bold">3</span>
                <h3 className="text-sm font-bold text-slate-900">Mock & Final Allotment</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Algorithms match candidate merit rank and category with available college seats.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">4</span>
                <h3 className="text-sm font-bold text-slate-900">Reporting & Joining</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Download provisional allotment letter and report to allotted medical college with documents.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
