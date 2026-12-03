"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, SearchX, Scale, Building2, Sparkles } from "lucide-react";
import { getColleges } from "@/lib/api";
import { useCompare } from "@/context/CompareContext";
import ViewToggle from "@/components/common/ViewToggle";
import SearchFilters from "@/components/common/SearchFilters";
import Pagination from "@/components/common/Pagination";
import Loading from "@/components/common/Loading";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import CollegeCard from "./CollegeCard";
import CollegeTable from "./CollegeTable";
import CompareFloatingBar from "./CompareFloatingBar";

/**
 * CollegeExplorer Component
 * Complete Medical Colleges Explorer focused strictly on Medical Colleges and Available Degrees
 */
export default function CollegeExplorer() {
  const router = useRouter();
  const { count: compareCount } = useCompare();

  // State
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View state: 'card' or 'table'
  const [view, setView] = useState("card");

  // Filters & Search
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name_asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Fetch only medical colleges from backend API
  const fetchCollegesData = async () => {
    try {
      setLoading(true);
      setError(null);

      const resCol = await getColleges();
      if (resCol.data && resCol.data.success) {
        setColleges(resCol.data.data || []);
      } else {
        setError(resCol.data?.message || "Failed to load medical colleges");
      }
    } catch (err) {
      console.error("Fetch colleges error:", err);
      setError(
        err.response?.data?.message || err.message || "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollegesData();
  }, []);

  // Compute dynamic state list from college locations
  const availableStates = useMemo(() => {
    const statesSet = new Set();
    colleges.forEach((c) => {
      const st = c.location?.state || c.state;
      if (st && st.trim()) {
        statesSet.add(st.trim());
      }
    });
    return Array.from(statesSet).sort();
  }, [colleges]);

  // Filter configurations
  const filterConfigs = useMemo(() => {
    return [
      {
        key: "type",
        label: "All College Types",
        options: [
          { label: "Government", value: "government" },
          { label: "Private", value: "private" },
          { label: "Deemed", value: "deemed" },
          { label: "Autonomous", value: "autonomous" },
          { label: "Public", value: "public" },
        ],
      },
      {
        key: "state",
        label: "All States",
        options: availableStates.map((s) => ({ label: s, value: s })),
      },
      {
        key: "status",
        label: "All Statuses",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },
    ];
  }, [availableStates]);

  const sortOptions = [
    { label: "Name (A to Z)", value: "name_asc" },
    { label: "Name (Z to A)", value: "name_desc" },
    { label: "Established Year (Newest)", value: "year_desc" },
    { label: "Established Year (Oldest)", value: "year_asc" },
  ];

  const handleFilterChange = (key, value) => {
    if (key === "state") setStateFilter(value);
    if (key === "type") setTypeFilter(value);
    if (key === "status") setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStateFilter("all");
    setTypeFilter("all");
    setStatusFilter("all");
    setSortBy("name_asc");
    setCurrentPage(1);
  };

  // Filtered & Sorted colleges
  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = colleges.filter((c) => {
      // 1. Text Search (name, city, state, collegeType)
      const cCity = c.location?.city || c.city || "";
      const cState = c.location?.state || c.state || "";

      const matchesSearch =
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q) ||
        cCity.toLowerCase().includes(q) ||
        cState.toLowerCase().includes(q) ||
        c.collegeType?.toLowerCase().includes(q);

      // 2. State Filter
      const matchesState =
        stateFilter === "all" ||
        cState.toLowerCase() === stateFilter.toLowerCase();

      // 3. Type Filter
      const matchesType =
        typeFilter === "all" ||
        c.collegeType?.toLowerCase() === typeFilter.toLowerCase();

      // 4. Status Filter
      const matchesStatus =
        statusFilter === "all" ||
        (c.status || "active").toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesState && matchesType && matchesStatus;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === "name_asc") {
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "name_desc") {
        return (b.name || "").localeCompare(a.name || "");
      }
      if (sortBy === "year_desc") {
        return (b.establishedYear || 0) - (a.establishedYear || 0);
      }
      if (sortBy === "year_asc") {
        return (a.establishedYear || 9999) - (b.establishedYear || 9999);
      }
      return 0;
    });

    return filtered;
  }, [colleges, search, stateFilter, typeFilter, statusFilter, sortBy]);

  // Paginated slice
  const totalItems = filteredAndSorted.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedColleges = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  return (
    <div className={`space-y-6 ${compareCount > 0 ? "pb-24 sm:pb-28" : ""}`}>
      {/* Page Header */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#118a7e] uppercase tracking-wider mb-1">
              <GraduationCap className="w-4 h-4 text-[#3baea0]" />
              <span>Medical Education Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1f6f78] tracking-tight">
              Explore Medical Colleges
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed font-medium">
              Discover accredited medical institutions, available degree courses, clinical seat matrix, and admission guidelines.
            </p>
          </div>

          {/* Counts & View Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 bg-white border border-[#93e4c1]/60 rounded-2xl text-center min-w-28 shadow-2xs">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Total Colleges
              </span>
              <span className="text-xl font-black text-[#1f6f78] font-mono-numbers">
                {colleges.length}
              </span>
            </div>

            {compareCount > 0 && (
              <Link
                href="/colleges/compare"
                className="px-5 py-2.5 bg-[#3baea0] hover:bg-[#118a7e] text-white rounded-full text-center min-w-28 transition shadow-md shadow-[#3baea0]/25 group"
              >
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compare</span>
                </div>
                <span className="text-sm font-black font-mono-numbers">
                  {compareCount} Selected
                </span>
              </Link>
            )}

            <ViewToggle view={view} onViewChange={setView} />
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <SearchFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search colleges by name, city, or state..."
        filters={{
          state: stateFilter,
          type: typeFilter,
          status: statusFilter,
        }}
        onFilterChange={handleFilterChange}
        filterConfigs={filterConfigs}
        sort={sortBy}
        onSortChange={setSortBy}
        sortOptions={sortOptions}
        onClearFilters={handleClearFilters}
        totalResults={totalItems}
      />

      {/* Main Content Area */}
      {loading ? (
        <Loading message="Loading medical colleges directory..." />
      ) : error ? (
        <ErrorMessage
          title="Could not load medical colleges"
          message={error}
          onRetry={fetchCollegesData}
        />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          title="No Colleges Found"
          message={
            search || stateFilter !== "all" || typeFilter !== "all" || statusFilter !== "all"
              ? "We couldn't find any medical colleges matching your specific search or filter criteria."
              : "No college records are currently available."
          }
          icon={SearchX}
          actionText="Clear All Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <>
          {/* Card View vs Table View */}
          {view === "card" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedColleges.map((col) => (
                <CollegeCard
                  key={col._id}
                  college={col}
                  onViewDetails={(c) => router.push(`/colleges/${c._id}`)}
                />
              ))}
            </div>
          ) : (
            <CollegeTable
              colleges={paginatedColleges}
              onViewDetails={(c) => router.push(`/colleges/${c._id}`)}
            />
          )}

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            totalItems={totalItems}
          />
        </>
      )}

      {/* Floating Compare Action Bar */}
      <CompareFloatingBar />
    </div>
  );
}
