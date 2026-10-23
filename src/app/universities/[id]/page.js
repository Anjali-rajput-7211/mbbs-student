"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Building2, MapPin, Globe, Phone, ArrowLeft, GraduationCap, ChevronRight } from "lucide-react";

const API = "http://localhost:5000";

function UniversityDetailsContent() {
  const params = useParams();
  const id = params?.id;

  const [university, setUniversity] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchUni = async () => {
      try {
        setLoading(true);
        const [resUni, resCol] = await Promise.all([
          axios.get(`${API}/api/universities/${id}`),
          axios.get(`${API}/api/universities/${id}/colleges`).catch(() => ({ data: { data: [] } })),
        ]);

        if (resUni.data && resUni.data.success) {
          setUniversity(resUni.data.data);
        } else {
          setErrorMsg("University not found.");
        }

        if (resCol.data && resCol.data.success) {
          setColleges(resCol.data.data || []);
        }
      } catch (err) {
        console.error("Fetch university error:", err);
        setErrorMsg("Failed to load university details.");
      } finally {
        setLoading(false);
      }
    };

    fetchUni();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-12 text-xs text-[#8491A7]">
          Loading university details...
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMsg || !university) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto p-12 text-center space-y-3">
          <Building2 className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-bold text-[#111A33]">{errorMsg || "University Not Found"}</p>
          <Link
            href="/universities"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B5CE2] text-white text-xs font-bold rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Universities</span>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const {
    name,
    shortName,
    type = "University",
    location = {},
    website,
    establishedYear,
    description,
  } = university;

  const locStr =
    location.city && location.state
      ? `${location.city}, ${location.state}`
      : location.state || "India";

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      <div className="bg-[#111A33] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#5B5CE2] text-white text-xs font-bold uppercase">
              {type} University
            </span>
            {establishedYear && (
              <span className="text-xs text-slate-300">Estd. {establishedYear}</span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">{name}</h1>
          {shortName && <p className="text-xs font-bold text-[#5B5CE2]">({shortName})</p>}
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
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {description && (
          <div className="bg-white rounded-3xl border border-[#DCE4F0] p-6 shadow-xs space-y-2">
            <h2 className="text-sm font-bold text-[#111A33]">About University</h2>
            <p className="text-xs text-[#25334D] leading-relaxed whitespace-pre-line">{description}</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111A33]">Affiliated Medical Colleges</h2>
            <span className="text-xs font-bold text-[#5B5CE2] bg-[#5B5CE2]/10 px-2.5 py-0.5 rounded-full">
              {colleges.length} Colleges
            </span>
          </div>

          {colleges.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE4F0] p-8 text-center text-xs text-[#8491A7]">
              No affiliated colleges listed yet under this university.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {colleges.map((col) => (
                <div
                  key={col._id}
                  className="bg-white rounded-2xl border border-[#DCE4F0] p-4 space-y-2 shadow-xs hover:border-[#5B5CE2] transition"
                >
                  <span className="text-[10px] font-bold text-[#3B82F6] bg-[#3B82F6]/10 px-2 py-0.5 rounded">
                    {col.collegeType || "Medical College"}
                  </span>
                  <h3 className="text-sm font-bold text-[#111A33]">{col.name}</h3>
                  <div className="pt-2 border-t border-[#DCE4F0]/60 flex items-center justify-between">
                    <Link
                      href={`/colleges/${col._id}`}
                      className="text-xs font-bold text-[#5B5CE2] hover:underline inline-flex items-center gap-1"
                    >
                      <span>View College</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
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

export default function UniversityDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#8491A7]">Loading university...</div>}>
      <UniversityDetailsContent />
    </Suspense>
  );
}
