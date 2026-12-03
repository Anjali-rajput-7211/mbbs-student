"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import {
  GraduationCap,
  Building2,
  Clock,
  CheckCircle2,
  FileCheck,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  MapPin,
  Award,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { getCollegeById, getCourseById } from "@/lib/api";

function CourseDetailContent() {
  const params = useParams();
  const router = useRouter();

  const collegeId = params?.id;
  const courseId = params?.courseId;

  const [college, setCollege] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!collegeId || !courseId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [resCol, resCourse] = await Promise.all([
          getCollegeById(collegeId),
          getCourseById(courseId),
        ]);

        if (resCol.data?.success && resCol.data?.data) {
          setCollege(resCol.data.data);
        } else {
          setError("Medical college not found.");
          return;
        }

        if (resCourse.data?.success && resCourse.data?.data) {
          setCourse(resCourse.data.data);
        } else {
          setError("Course / Degree record not found.");
        }
      } catch (err) {
        console.error("Failed to load course details:", err);
        setError(
          err.response?.data?.message || err.message || "Failed to load course details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [collegeId, courseId]);

  if (loading) {
    return <Loading message="Loading course curriculum and degree details..." fullScreen />;
  }

  if (error || !course || !college) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE4F0] p-10 text-center max-w-lg mx-auto my-12 shadow-xs space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <BookOpen className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-[#111A33]">
          {error || "Course Not Found"}
        </h2>
        <p className="text-xs text-[#8491A7] max-w-sm mx-auto">
          The requested medical course record could not be found for this college.
        </p>
        <div className="pt-2">
          <Link
            href={`/colleges/${collegeId}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold shadow-xs hover:bg-[#4a4bc9] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to College Details</span>
          </Link>
        </div>
      </div>
    );
  }

  const streamName =
    course.stream?.name || course.streamName || "Medical Sciences";
  const degreeName =
    course.degree?.name || course.fullName || "Bachelor of Medicine & Surgery";
  const degreeLevel =
    course.degree?.level?.toUpperCase() ||
    course.degreeLevel ||
    (course.name.toLowerCase().includes("md") || course.name.toLowerCase().includes("ms")
      ? "POSTGRADUATE (PG)"
      : "UNDERGRADUATE (UG)");

  const durationStr =
    course.durationText ||
    (course.duration?.value
      ? `${course.duration.value} ${course.duration.unit || "Years"}`
      : "5.5 Years");

  const minPercentage =
    course.eligibility?.minimumPercentage || 50;
  const qualification =
    course.eligibility?.requiredQualification || course.eligibilityText || "10+2 with Physics, Chemistry & Biology (PCB)";

  const locationStr =
    college.location?.city && college.location?.state
      ? `${college.location.city}, ${college.location.state}`
      : college.location?.state || college.location?.city || "India";

  return (
    <div className="space-y-6">
      {/* Breadcrumbs & Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#8491A7] flex-wrap">
          <Link href="/" className="hover:text-[#5B5CE2] transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/colleges" className="hover:text-[#5B5CE2] transition">
            Medical Colleges
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/colleges/${collegeId}`} className="hover:text-[#5B5CE2] transition truncate max-w-[150px] sm:max-w-[200px]">
            {college.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-[#111A33]">{course.name}</span>
        </nav>

        <Link
          href={`/colleges/${collegeId}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#DCE4F0] bg-white hover:bg-[#F5F8FC] text-xs font-bold text-[#25334D] transition shadow-xs self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#5B5CE2]" />
          <span>Back to College Details</span>
        </Link>
      </div>

      {/* Main Course Hero Card */}
      <div className="bg-white rounded-2xl border border-[#DCE4F0] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                {degreeLevel}
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {streamName}
              </span>
              {course.code && (
                <span className="font-mono text-xs font-bold text-[#8491A7] bg-[#F5F8FC] px-2 py-0.5 rounded border border-[#DCE4F0]">
                  Code: #{course.code}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#111A33] tracking-tight">
                {course.name}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#5B5CE2] mt-1">
                {degreeName}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#8491A7] max-w-3xl leading-relaxed">
              {course.description ||
                `${course.name} is a comprehensive accredited clinical medical program providing intensive didactic coursework, laboratory diagnostics, and patient rotations at ${college.name}.`}
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              href={`/student/applications/new?collegeId=${collegeId}&courseId=${courseId}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#5B5CE2] hover:bg-[#4a4bc9] text-white text-sm font-bold shadow-md shadow-[#5B5CE2]/20 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply for this Course</span>
            </Link>
          </div>
        </div>

        {/* Course Key Highlights Grid */}
        <div className="mt-8 pt-6 border-t border-[#DCE4F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8491A7] uppercase tracking-wider">
              <Clock className="w-4 h-4 text-[#5B5CE2]" />
              <span>Program Duration</span>
            </div>
            <div className="text-base font-black text-[#111A33]">
              {durationStr}
            </div>
            <p className="text-[11px] text-[#8491A7]">Including clinical internship</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8491A7] uppercase tracking-wider">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>Min. Qualifying Marks</span>
            </div>
            <div className="text-base font-black text-[#111A33]">
              {minPercentage}% in 10+2
            </div>
            <p className="text-[11px] text-[#8491A7]">Physics, Chem, Biology aggregate</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8491A7] uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Entrance Examination</span>
            </div>
            <div className="text-base font-black text-[#111A33]">
              NEET-UG / PG
            </div>
            <p className="text-[11px] text-[#8491A7]">National Testing Agency (NTA)</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8491A7] uppercase tracking-wider">
              <Layers className="w-4 h-4 text-amber-600" />
              <span>Degree Level</span>
            </div>
            <div className="text-base font-black text-[#111A33]">
              {degreeLevel}
            </div>
            <p className="text-[11px] text-[#8491A7]">Accredited Medical Curriculum</p>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Eligibility & Offering College */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Eligibility & Syllabus */}
        <div className="lg:col-span-2 space-y-6">
          {/* Eligibility Criteria */}
          <div className="bg-white rounded-2xl border border-[#DCE4F0] p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#5B5CE2]" />
              <h2 className="text-base font-bold text-[#111A33]">
                Eligibility Criteria & Prerequisites
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#25334D]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Educational Qualification:</strong> Must have passed 10+2 or equivalent with Physics, Chemistry, Biology/Biotechnology, and English as core subjects.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Minimum Aggregate:</strong> At least <strong>{minPercentage}%</strong> aggregate marks in PCB for General category (40% for Reserved categories).
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Age Limit:</strong> Completed minimum 17 years of age on or before December 31st of the admission year.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Competitive Score:</strong> Valid qualified percentile in National Eligibility cum Entrance Test (NEET).
                </span>
              </div>
            </div>
          </div>

          {/* Academic Overview */}
          <div className="bg-white rounded-2xl border border-[#DCE4F0] p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#5B5CE2]" />
              <h2 className="text-base font-bold text-[#111A33]">
                Academic Curriculum & Clinical Training
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#8491A7] leading-relaxed">
              The curriculum incorporates preclinical foundations (Anatomy, Physiology, Biochemistry), paraclinical disciplines (Pathology, Pharmacology, Microbiology, Forensic Medicine), and extensive clinical rotations (General Medicine, General Surgery, Obstetrics & Gynaecology, Paediatrics, Orthopaedics, and allied specialities) with mandatory one-year rotational residential internship.
            </p>
          </div>
        </div>

        {/* Right 1 Col: Offering Medical College Card Snippet */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#DCE4F0] p-6 shadow-xs space-y-4">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8491A7] block">
              OFFERING MEDICAL COLLEGE
            </span>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] flex items-center justify-center shrink-0 overflow-hidden text-[#5B5CE2] font-black text-sm">
                {college.logo ? (
                  <img
                    src={college.logo}
                    alt=""
                    className="w-full h-full object-contain p-1"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <GraduationCap className="w-6 h-6 text-[#5B5CE2]" />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#111A33] line-clamp-1">
                  {college.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#8491A7] mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{locationStr}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCE4F0]/70 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8491A7]">College Type:</span>
                <span className="font-bold text-[#111A33] capitalize">
                  {college.collegeType || "Medical College"}
                </span>
              </div>
              {college.establishedYear && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8491A7]">Established:</span>
                  <span className="font-bold text-[#111A33]">
                    {college.establishedYear}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#8491A7]">Directorate Status:</span>
                <span className="font-bold text-emerald-600">
                  Verified Institution
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={`/colleges/${collegeId}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#F5F8FC] hover:bg-slate-100 text-[#25334D] text-xs font-bold transition border border-[#DCE4F0]"
              >
                <span>View Full College Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CollegeCourseDetailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Suspense fallback={<div className="h-20 bg-white border-b border-[#DCE4F0]" />}>
        <Navbar />
      </Suspense>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<Loading message="Loading course curriculum..." fullScreen />}>
          <CourseDetailContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
