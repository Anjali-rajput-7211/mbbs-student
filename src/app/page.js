"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CollegeDetailsModal from "@/components/modals/CollegeDetailsModal";
import CollegeCard from "@/components/colleges/CollegeCard";
import {
  Search,
  Building2,
  GraduationCap,
  Sparkles,
  ArrowRight,
  UserCheck,
  Layers,
  Award,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Phone,
  Mail,
  HelpCircle,
  CheckCircle2,
  Scale,
  FileCheck,
  Users,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function HomePage() {
  const [colleges, setColleges] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedCollege, setSelectedCollege] = useState(null);

  // Fetch portal data directly via Axios (beginner friendly)
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const resCol = await axios.get(`${API}/api/colleges`);
        if (resCol.data && resCol.data.success) {
          setColleges(resCol.data.data || []);
        }
      } catch (err) {
        console.error("Home data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Quick filter
  const filteredColleges = colleges.filter((c) => {
    const q = search.toLowerCase();
    return (
      !search.trim() ||
      c.name?.toLowerCase().includes(q) ||
      c.location?.city?.toLowerCase().includes(q) ||
      c.location?.state?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-indigo-500 selection:text-white">
      <Navbar />

      {/* Hero Section matching User's Medical Reference UI */}
      <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
        
        {/* Curved Soft Mint Hero Card */}
        <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#e8f8f2] to-[#b9eed8] border border-[#93e4c1]/50 p-6 sm:p-10 lg:p-12 shadow-sm relative overflow-hidden">
          {/* Subtle Organic Background Circles */}
          <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#3baea0]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-10 w-64 h-64 bg-[#93e4c1]/30 rounded-full blur-xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* Left Column: Floating White Appointment / Request Card */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/80 space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#1f6f78] tracking-tight">
                    Request an Appointment
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                    Book your appointment easily and get the best care from our expert doctors.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    window.location.href = "/student/applications/new";
                  }}
                  className="space-y-3.5"
                >
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Full Name"
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#3baea0] focus:ring-1 focus:ring-[#3baea0] outline-none transition font-medium"
                    />
                  </div>

                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#3baea0] focus:ring-1 focus:ring-[#3baea0] outline-none transition font-medium"
                    />
                  </div>

                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      defaultValue="mbbs"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#3baea0] focus:ring-1 focus:ring-[#3baea0] outline-none transition font-medium appearance-none cursor-pointer"
                    >
                      <option value="mbbs">MBBS - Clinical Medicine</option>
                      <option value="bds">BDS - Dental Surgery</option>
                      <option value="aiq">All India Quota (AIQ) 15%</option>
                      <option value="state">State Medical Quota 85%</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#3baea0]/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <span>Send Request</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-600 border-t border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-[#93e4c1]/40 text-[#118a7e] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#118a7e]" />
                  </div>
                  <span className="leading-tight">
                    Your health is our priority. We are here for you, always.
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Smiling Doctor Portrait with Health Flourish */}
            <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center justify-center relative">
              <div className="relative w-full max-w-md mx-auto group">
                <div className="rounded-[36px] overflow-hidden shadow-2xl border-4 border-white/90 bg-gradient-to-b from-white/40 to-[#93e4c1]/20">
                  <img
                    src="/images/doctor_hero.jpg"
                    alt="Medical Admissions Specialist"
                    className="w-full h-auto max-h-[440px] object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                </div>
                {/* Floating Directorate Badge */}
                <div className="absolute -bottom-3 right-4 bg-white/95 backdrop-blur-md border border-[#93e4c1] px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
                  <span className="text-xs font-black text-[#1f6f78]">Verified Medical Directorate</span>
                </div>
              </div>

              {/* Quick Trust Highlights Row */}
              <div className="grid grid-cols-3 gap-3 w-full max-w-md mt-2">
                <div className="bg-white/80 backdrop-blur-xs border border-white rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">700+</p>
                  <p className="text-[10px] text-slate-600 font-semibold">Institutions</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xs border border-white rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">150,000+</p>
                  <p className="text-[10px] text-slate-600 font-semibold">Candidates</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xs border border-white rounded-2xl p-2.5 text-center shadow-xs">
                  <p className="text-sm font-black text-[#118a7e]">100%</p>
                  <p className="text-[10px] text-slate-600 font-semibold">NMC Verified</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Lower Section directly matching user's reference screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
          
          {/* Left Column: Mission & Learn More */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#118a7e]">
              <span>— Your Health, Our Mission</span>
            </div>

            <h3 className="text-2xl sm:text-4xl font-black text-[#1f6f78] tracking-tight leading-tight">
              The Best Medical Care for a{" "}
              <span className="text-[#3baea0]">Healthier You</span>
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              At MedCounsel Medical Center, we provide high-quality, compassionate healthcare and expert admissions guidance for every stage of life. Our team of experienced doctors and modern facilities are here to keep you and your medical aspirations healthy and safe.
            </p>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <span>Learn More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: Modern Clinic Reception Photo + 3 Stat Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl overflow-hidden border border-[#93e4c1]/60 shadow-lg relative group">
              <img
                src="/images/clinic_reception.jpg"
                alt="Modern Medical Admissions Consultation Center"
                className="w-full h-auto max-h-[280px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101A33]/70 via-transparent to-transparent flex items-end p-4">
                <p className="text-white text-xs font-bold tracking-wide">MedCounsel State-of-the-Art Admissions Center</p>
              </div>
            </div>

            {/* 3 Metric Stat Cards row from screenshot */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">850+</p>
                <p className="text-[10px] text-slate-500 font-medium">Happy Patients</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">50+</p>
                <p className="text-[10px] text-slate-500 font-medium">Expert Doctors</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1">
                <div className="w-7 h-7 rounded-lg bg-[#dcf5eb] text-[#118a7e] flex items-center justify-center font-bold">
                  <Award className="w-4 h-4" />
                </div>
                <p className="text-lg font-black text-[#1f6f78]">15+</p>
                <p className="text-[10px] text-slate-500 font-medium">Years of Experience</p>
              </div>
            </div>
          </div>

        </div>

        {/* Search Box in Modern Pill Style */}
        <div className="max-w-3xl mx-auto pt-6">
          <div className="bg-white rounded-full p-2.5 shadow-lg border border-slate-200 flex items-center gap-2">
            <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
            <input
              type="text"
              placeholder="Search medical colleges by name, city or state..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-2 px-2 bg-transparent text-xs sm:text-sm text-slate-900 focus:outline-hidden font-medium placeholder:text-slate-400"
            />
            <Link
              href="/colleges"
              className="px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 shrink-0 inline-flex items-center gap-2 transition cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Search</span>
            </Link>
          </div>
        </div>

      </section>

      {/* 4-Step Process Guide */}
      <section className="py-16 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Step-by-Step Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Centralized Counselling Procedure
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Four verified stages to complete your MBBS admission journey.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Register & Verify",
                desc: "Create candidate account and authenticate your verified NEET UG credentials.",
                icon: UserCheck,
              },
              {
                step: "02",
                title: "Inspect Colleges",
                desc: "Browse participating medical institutions, annual seat intake, and fee matrix.",
                icon: Building2,
              },
              {
                step: "03",
                title: "Lock Choice Filings",
                desc: "Select preferred College, Degree, and Stream to lock your Round 1 choices.",
                icon: Layers,
              },
              {
                step: "04",
                title: "Seat Allotment",
                desc: "Download official allotment letter and report to allotted college with documents.",
                icon: Award,
              },
            ].map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-slate-50/80 hover:bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3.5 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-1 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-600/20 group-hover:scale-105 transition-transform">
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-black text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Medical Colleges */}
      <section className="py-16 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
                Directory Spotlight
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Participating Medical Institutions
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Accredited government and private medical colleges with approved clinical seats
              </p>
            </div>
            <Link
              href="/colleges"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-indigo-600 hover:border-indigo-400 transition self-start sm:self-auto shadow-xs"
            >
              <span>View All Colleges ({colleges.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl border border-slate-200 bg-white p-6 skeleton-shimmer" />
              ))}
            </div>
          ) : filteredColleges.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No medical colleges found matching &quot;{search}&quot;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredColleges.slice(0, 6).map((college) => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Medical Degrees & Programs */}
      <section className="py-16 bg-white border-t border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
                Academic Curriculum
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Medical Degrees & Approved Programs
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Clinical degrees and undergraduate curriculum offered across accredited medical colleges.
              </p>
            </div>

            <Link
              href="/colleges"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs self-start sm:self-auto cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Explore All Colleges</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                code: "MBBS",
                name: "Bachelor of Medicine & Surgery",
                level: "Undergraduate (UG)",
                duration: "5.5 Years",
                desc: "Primary medical qualification conferring statutory license to practice modern clinical medicine.",
              },
              {
                code: "BDS",
                name: "Bachelor of Dental Surgery",
                level: "Undergraduate (UG)",
                duration: "5 Years",
                desc: "Accredited dental science program covering oral surgery, orthodontics, and restorative dentistry.",
              },
              {
                code: "BAMS",
                name: "Bachelor of Ayurvedic Medicine",
                level: "Undergraduate (UG)",
                duration: "5.5 Years",
                desc: "Comprehensive curriculum combining traditional pharmacology and modern clinical diagnostics.",
              },
              {
                code: "MD / MS",
                name: "Doctor of Medicine & Surgery",
                level: "Postgraduate (PG)",
                duration: "3 Years",
                desc: "Advanced clinical specialization in Surgery, Pediatrics, Radiodiagnosis, and General Medicine.",
              },
            ].map((deg) => (
              <Link
                key={deg.code}
                href="/colleges"
                className="p-6 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/90 transition-all duration-200 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-1 cursor-pointer flex flex-col justify-between group space-y-3.5 text-left"
              >
                <div className="space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200/60 inline-block">
                    {deg.level}
                  </span>
                  <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {deg.code}
                  </h3>
                  <p className="text-xs font-bold text-slate-700">
                    {deg.name}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {deg.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">
                    Duration: <strong className="text-slate-900 font-mono-numbers">{deg.duration}</strong>
                  </span>
                  <span className="text-indigo-600 font-bold group-hover:translate-x-0.5 transition flex items-center gap-0.5">
                    <span>Colleges</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Candidate Helpline & Support Grid */}
      <section id="contact" className="py-16 bg-slate-50/60 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Candidate Helpdesk & Liaison
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Need Assistance With Choice Filling?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Our verified admissions officers and counselling grievance cell are available to assist candidates throughout the process.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Phone className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Toll-Free Helpline</h3>
              <p className="text-xs font-mono font-bold text-slate-700">1800-11-MEDC</p>
              <p className="text-[11px] text-slate-400">09:00 AM – 06:00 PM (Mon–Sat)</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Official Directorate Desk</h3>
              <p className="text-xs font-mono text-slate-700">support@medcounsel.org</p>
              <p className="text-[11px] text-slate-400">Average response time: 24h</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 text-center space-y-3 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Submit Grievance Ticket</h3>
                <p className="text-xs text-slate-500">Log technical, payment, or allotment queries</p>
              </div>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <span>Open Helpdesk</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-14 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-white border-t border-slate-800 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4 relative z-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Ready to Participate in Centralized Counselling?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Register your verified candidate credentials or sign in to participate in mock allotment and lock choices.
          </p>
          <div className="flex items-center justify-center gap-3 pt-3">
            <Link
              href="/signup"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition active:scale-[0.98] cursor-pointer"
            >
              Candidate Registration
            </Link>
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* College Details Modal */}
      <CollegeDetailsModal
        college={selectedCollege}
        isOpen={Boolean(selectedCollege)}
        onClose={() => setSelectedCollege(null)}
      />

      <Footer />
    </div>
  );
}
