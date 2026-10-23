"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UniversityCard from "@/components/cards/UniversityCard";
import CollegeCard from "@/components/cards/CollegeCard";
import api from "@/lib/api";
import {
  Search,
  Building2,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  BookOpen,
  UserCheck,
  Award,
} from "lucide-react";

export default function HomePage() {
  const [universities, setUniversities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch real data from backend
  useEffect(() => {
    const fetchPortalData = async () => {
      try {
        setLoading(true);
        const [uniRes, colRes, degRes] = await Promise.allSettled([
          api.get("/api/universities"),
          api.get("/api/colleges"),
          api.get("/api/degrees"),
        ]);

        if (uniRes.status === "fulfilled" && uniRes.value?.data?.success) {
          setUniversities(uniRes.value.data.data || []);
        }
        if (colRes.status === "fulfilled" && colRes.value?.data?.success) {
          setColleges(colRes.value.data.data || []);
        }
        if (degRes.status === "fulfilled" && degRes.value?.data?.success) {
          setDegrees(degRes.value.data.data || []);
        }
      } catch (err) {
        console.error("Home data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPortalData();
  }, []);

  // Filtered lists for quick search
  const filteredUniversities = universities.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.location?.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredColleges = colleges.filter(
    (c) =>
      c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location?.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      {/* ========================================================= */}
      {/* HERO SECTION */}
      {/* ========================================================= */}
      <section className="relative bg-[#111A33] text-white overflow-hidden py-16 sm:py-24 border-b border-[#111A33]">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#5B5CE2]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#3B82F6]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#5B5CE2] text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#5B5CE2]" />
            <span className="text-white">NEET UG & PG Counselling 2026</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight">
            Your Gateway to India's Premier{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5B5CE2] to-[#3B82F6]">
              Medical Institutions
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#8491A7] max-w-2xl mx-auto leading-relaxed">
            Discover accredited medical universities, browse government and private medical colleges, track seat matrix, and submit centralized counselling applications in one portal.
          </p>

          {/* Quick Search Box */}
          <div className="max-w-2xl mx-auto pt-4">
            <div className="bg-white rounded-2xl p-2 shadow-2xl flex items-center gap-2 border border-white/20">
              <Search className="w-5 h-5 text-[#8491A7] ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Search medical colleges, universities, or states (e.g. AIIMS, Delhi)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-2.5 px-2 bg-transparent text-sm text-[#25334D] placeholder-[#8491A7] focus:outline-hidden font-medium"
              />
              <button
                type="button"
                className="px-6 py-2.5 bg-[#5B5CE2] hover:bg-[#494acc] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#5B5CE2]/30 transition shrink-0 cursor-pointer"
              >
                Search
              </button>
            </div>

            {/* Quick stats counter */}
            <div className="grid grid-cols-3 gap-4 pt-8 text-center max-w-xl mx-auto">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xl sm:text-2xl font-black text-white font-mono block">
                  {universities.length}
                </span>
                <span className="text-[11px] font-bold text-[#8491A7] uppercase tracking-wider">
                  Universities
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xl sm:text-2xl font-black text-[#5B5CE2] font-mono block">
                  {colleges.length}
                </span>
                <span className="text-[11px] font-bold text-[#8491A7] uppercase tracking-wider">
                  Medical Colleges
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono block">
                  100%
                </span>
                <span className="text-[11px] font-bold text-[#8491A7] uppercase tracking-wider">
                  Verified Data
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4-STEP COUNSELLING PROCESS OVERVIEW */}
      {/* ========================================================= */}
      <section className="py-16 bg-white border-b border-[#DCE4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-[#5B5CE2] uppercase tracking-wider">
              Step-by-Step Guidance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111A33]">
              The Centralized Counselling Workflow
            </h2>
            <p className="text-xs sm:text-sm text-[#8491A7]">
              Simple, transparent, and merit-based admission roadmap for MBBS aspirants.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Register & Profile",
                desc: "Create candidate account and verify your NEET Roll Number and score details.",
                icon: UserCheck,
              },
              {
                step: "02",
                title: "Explore Institutions",
                desc: "Review participating universities, college facilities, seat intake, and quota eligibility.",
                icon: Building2,
              },
              {
                step: "03",
                title: "Submit Choice Application",
                desc: "Select preferred Degree, Stream, College, and confirm your counselling application.",
                icon: Layers,
              },
              {
                step: "04",
                title: "Allotment & Verification",
                desc: "Receive merit-based seat allotment letter, download pass, and report to college.",
                icon: Award,
              },
            ].map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#F5F8FC] rounded-2xl border border-[#DCE4F0] p-6 space-y-4 hover:border-[#5B5CE2] transition relative"
                >
                  <span className="text-3xl font-black text-[#5B5CE2]/20 font-mono absolute top-4 right-4">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#5B5CE2] text-white flex items-center justify-center font-bold shadow-md shadow-[#5B5CE2]/20">
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#111A33] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#8491A7] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FEATURED MEDICAL COLLEGES (REAL BACKEND DATA) */}
      {/* ========================================================= */}
      <section className="py-16 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#5B5CE2] uppercase tracking-wider block mb-1">
                Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111A33]">
                Participating Medical Colleges
              </h2>
              <p className="text-xs sm:text-sm text-[#8491A7]">
                Live list of accredited government & private medical colleges.
              </p>
            </div>
            <Link
              href="/colleges"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5B5CE2] hover:text-[#4243be] transition"
            >
              <span>View All Colleges ({colleges.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="inline-block w-8 h-8 border-4 border-[#5B5CE2] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-bold text-[#8491A7]">Loading medical colleges...</p>
            </div>
          ) : filteredColleges.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE4F0] p-10 text-center">
              <GraduationCap className="w-8 h-8 text-[#8491A7] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111A33]">No medical colleges found</p>
              <p className="text-xs text-[#8491A7]">Try adjusting your search query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredColleges.slice(0, 6).map((college) => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* FEATURED UNIVERSITIES (REAL BACKEND DATA) */}
      {/* ========================================================= */}
      <section className="py-16 bg-white border-t border-[#DCE4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#5B5CE2] uppercase tracking-wider block mb-1">
                Affiliation Boards
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111A33]">
                Medical Universities
              </h2>
              <p className="text-xs sm:text-sm text-[#8491A7]">
                State, Central, and Deemed Medical Universities conducting seat allotments.
              </p>
            </div>
            <Link
              href="/universities"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5B5CE2] hover:text-[#4243be] transition"
            >
              <span>Explore All Universities ({universities.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="inline-block w-8 h-8 border-4 border-[#5B5CE2] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-bold text-[#8491A7]">Loading universities...</p>
            </div>
          ) : filteredUniversities.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE4F0] p-10 text-center">
              <Building2 className="w-8 h-8 text-[#8491A7] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111A33]">No universities matched</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredUniversities.slice(0, 6).map((uni) => (
                <UniversityCard key={uni._id} university={uni} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* CALL TO ACTION BANNER */}
      {/* ========================================================= */}
      <section className="py-16 bg-[#F5F8FC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-[#111A33] via-[#1d2744] to-[#111A33] rounded-3xl p-8 sm:p-12 text-white border border-[#111A33] shadow-xl text-center space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-[#5B5CE2] mx-auto flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Ready to Submit Your Counselling Application?
              </h2>
              <p className="text-xs sm:text-sm text-[#8491A7] max-w-xl mx-auto">
                Sign in with your registered student credentials or create a new account to enter your NEET score and apply for choice filling.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/signup"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#5B5CE2]/30 transition"
              >
                Create Candidate Account
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold border border-white/20 transition"
              >
                Sign In to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
