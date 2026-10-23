"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Building2, Search, MapPin, Globe, ChevronRight, X } from "lucide-react";

const API = "http://localhost:5000";

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const fetchUniversities = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/universities`);
      if (res.data && res.data.success) {
        setUniversities(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch universities error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUniversities();
  }, []);

  const filtered = universities.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search.trim() ||
      u.name?.toLowerCase().includes(q) ||
      u.shortName?.toLowerCase().includes(q) ||
      u.location?.state?.toLowerCase().includes(q);

    const matchType =
      typeFilter === "all" ||
      u.type?.toLowerCase() === typeFilter.toLowerCase();

    return matchSearch && matchType;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Navbar />

      {/* Banner */}
      <div className="bg-[#111A33] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <span className="px-3 py-1 rounded-full bg-[#5B5CE2]/20 text-[#5B5CE2] text-xs font-bold uppercase tracking-wider inline-block">
            Affiliation Boards
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            Medical Universities Explorer
          </h1>
          <p className="text-xs sm:text-sm text-[#8491A7] max-w-xl">
            Explore state and central medical universities conducting seat allotments across India.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-[#DCE4F0] p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8491A7] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search universities by name or state..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F5F8FC] border border-[#DCE4F0] rounded-xl text-xs sm:text-sm text-[#25334D] focus:border-[#5B5CE2] focus:outline-hidden"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8491A7]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#8491A7] mr-1 hidden sm:inline">Type:</span>
            {["all", "Central", "State", "Deemed", "Private"].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  typeFilter === t
                    ? "bg-[#5B5CE2] text-white"
                    : "bg-[#F5F8FC] text-[#25334D] border border-[#DCE4F0]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-[#8491A7] font-semibold">
          Showing {filtered.length} of {universities.length} universities
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-[#8491A7]">Loading universities...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DCE4F0] p-12 text-center space-y-2">
            <Building2 className="w-10 h-10 text-[#8491A7] mx-auto" />
            <p className="text-sm font-bold text-[#111A33]">No Universities Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((uni) => {
              const locStr =
                uni.location?.city && uni.location?.state
                  ? `${uni.location.city}, ${uni.location.state}`
                  : uni.location?.state || "India";

              return (
                <div
                  key={uni._id}
                  className="bg-white rounded-2xl border border-[#DCE4F0] p-5 shadow-xs hover:border-[#5B5CE2] transition flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-bold text-[#5B5CE2] bg-[#5B5CE2]/10 px-2 py-0.5 rounded uppercase">
                      {uni.type || "University"}
                    </span>
                    <h3 className="text-base font-bold text-[#111A33] line-clamp-2">{uni.name}</h3>
                    {uni.shortName && (
                      <p className="text-xs text-[#8491A7]">({uni.shortName})</p>
                    )}
                    <div className="text-xs text-[#8491A7] flex items-center gap-1.5 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#8491A7] shrink-0" />
                      <span>{locStr}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#DCE4F0]/60 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#8491A7]">Affiliated Board</span>
                    <Link
                      href={`/universities/${uni._id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#5B5CE2] hover:underline"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
