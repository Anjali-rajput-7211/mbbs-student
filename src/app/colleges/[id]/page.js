"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  GraduationCap,
  Building2,
  MapPin,
  Globe,
  Phone,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

const API = "http://localhost:5000";

function CollegeDetailsContent() {
  const params = useParams();
  const id = params?.id;

  const [college, setCollege] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchCollege = async () => {
      try {
        setLoading(true);
        const [resCol, resCourse] = await Promise.all([
          axios.get(`${API}/api/colleges/${id}`),
          axios.get(`${API}/api/colleges/${id}/courses`).catch(() => ({ data: { data: [] } })),
        ]);

        if (resCol.data && resCol.data.success) {
          setCollege(resCol.data.data);
        } else {
          setErrorMsg("Medical college not found.");
        }

        if (resCourse.data && resCourse.data.success) {
          setCourses(resCourse.data.data || []);
        }
      } catch (err) {
        console.error("Fetch college error:", err);
        setErrorMsg("Failed to load college details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCollege();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-12 text-xs text-[#8491A7]">
          Loading medical college profile...
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMsg || !college) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto p-12 text-center space-y-3">
          <GraduationCap className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-bold text-[#111A33]">{errorMsg || "College Not Found"}</p>
          <Link
            href="/colleges"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B5CE2] text-white text-xs font-bold rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Colleges</span>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const {
    name,
    code,
    collegeType = "Medical College",
    university,
    location = {},
    contact = {},
    website,
    totalSeats,
    description,
  } = college;

  const uniObj = typeof university === "object" ? university : null;
  const uniName = uniObj?.name || "Affiliated Medical University";
  const uniId = uniObj?._id || "";

  const locStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || "India";

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      {/* Hero */}
      <div className="bg-[#111A33] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#5B5CE2] text-white text-xs font-bold uppercase">
                {collegeType}
              </span>
              {code && (
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-mono font-bold">
                  Code: {code}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white">{name}</h1>
            <p className="text-xs sm:text-sm text-[#8491A7] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#5B5CE2]" />
              <span>Affiliated to: </span>
              <span className="text-white font-semibold">{uniName}</span>
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#5B5CE2]" />
                {locStr}
              </span>
              {website && (
                <a
                  href={website.startsWith("http") ? website : `https://${website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:underline text-indigo-300"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {website}
                </a>
              )}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 shrink-0">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase block">
              Admission Status
            </span>
            <p className="text-xs text-emerald-400 font-bold">Open for Counselling Choice</p>
            {totalSeats ? (
              <p className="text-xs text-slate-300">
                Intake: <strong className="text-white">{totalSeats} Seats</strong>
              </p>
            ) : null}
            <Link
              href={`/student/applications/new?collegeId=${college._id}${uniId ? `&universityId=${uniId}` : ""}`}
              className="inline-flex items-center justify-center gap-1.5 w-full px-5 py-2.5 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply for this College</span>
            </Link>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {description && (
          <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs space-y-2">
            <h2 className="text-sm font-bold text-[#111A33]">About the College</h2>
            <p className="text-xs text-[#25334D] leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111A33]">Offered Degrees & Courses</h2>
            <span className="text-xs font-bold text-[#5B5CE2] bg-[#5B5CE2]/10 px-2.5 py-0.5 rounded-full">
              {courses.length} Approved Courses
            </span>
          </div>

          {courses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE4F0] p-8 text-center text-xs text-[#8491A7]">
              MBBS (Bachelor of Medicine, Bachelor of Surgery) Active
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {courses.map((course, idx) => (
                <div
                  key={course._id || idx}
                  className="bg-white rounded-2xl border border-[#DCE4F0] p-4 space-y-1 shadow-xs"
                >
                  <span className="text-[10px] font-bold text-[#5B5CE2] bg-[#5B5CE2]/10 px-2 py-0.5 rounded">
                    {course.level || "Degree"}
                  </span>
                  <h3 className="text-xs font-bold text-[#111A33] mt-1">{course.name}</h3>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CollegeDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#8491A7]">Loading college...</div>}>
      <CollegeDetailsContent />
    </Suspense>
  );
}
