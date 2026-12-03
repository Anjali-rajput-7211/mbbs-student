"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Building2, Layers, SearchX } from "lucide-react";
import { getUniversities } from "@/lib/api";
import ViewToggle from "@/components/common/ViewToggle";
import SearchFilters from "@/components/common/SearchFilters";
import Pagination from "@/components/common/Pagination";
import Loading from "@/components/common/Loading";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import UniversityCard from "./UniversityCard";
import UniversityTable from "./UniversityTable";

/**
 * UniversityExplorer Component
 * Complete University Directory with Card & Table views, searching, filtering, sorting, and pagination
 */
export default function UniversityExplorer() {
  const router = useRouter();

  // State
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View state: 'card' or 'table'
  const [view, setView] = useState("card");

  // Filters & Search
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name_asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Fetch universities from backend API
  const fetchUniversitiesData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getUniversities();

      if (res.data && res.data.success) {
        setUniversities(res.data.data || []);
      } else {
        setError(res.data?.message || "Failed to load universities");
      }
    } catch (err) {
      console.error("Fetch universities error:", err);
      setError(err.response?.data?.message || err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUniversitiesData();
  }, []);

  // Compute dynamic state list from actual data for the filter dropdown
  const availableStates = useMemo(() => {
    const statesSet = new Set();
    universities.forEach((u) => {
      if (u.location?.state && u.location.state.trim()) {
        statesSet.add(u.location.state.trim());
      }
    });
    return Array.from(statesSet).sort();
  }, [universities]);

  // Filter options configuration
  const filterConfigs = useMemo(() => {
    return [
      {
        key: "type",
        label: "All University Types",
        options: [
          { label: "Central University", value: "central" },
          { label: "State University", value: "state" },
          { label: "Deemed University", value: "deemed" },
          { label: "Private University", value: "private" },
          { label: "International", value: "international" },
        ],
      },
      {
        key: "state",
        label: "All States",
        options: availableStates.map((st) => ({ label: st, value: st })),
      },
      {
        key: "status",
        label: "All Statuses",
        options: [
          { label: "Active Only", value: "active" },
          { label: "Pending", value: "pending" },
        ],
      },
    ];
  }, [availableStates]);

  const sortOptions = [
    { label: "Name (A - Z)", value: "name_asc" },
    { label: "Name (Z - A)", value: "name_desc" },
    { label: "Colleges (High to Low)", value: "colleges_desc" },
    { label: "Colleges (Low to High)", value: "colleges_asc" },
    { label: "Established (Newest)", value: "year_desc" },
    { label: "Established (Oldest)", value: "year_asc" },
  ];

  // Handle individual filter change
  const handleFilterChange = (key, value) => {
    if (key === "type") setTypeFilter(value);
    if (key === "state") setStateFilter(value);
    if (key === "status") setStatusFilter(value);
    setCurrentPage(1);
  };

  // Clear all filters & search
  const handleClearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStateFilter("all");
    setStatusFilter("all");
    setSortBy("name_asc");
    setCurrentPage(1);
  };

  // Filtered & Sorted universities
  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = universities.filter((u) => {
      // 1. Text Search (name, shortName, city, state, country)
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.shortName?.toLowerCase().includes(q) ||
        u.location?.city?.toLowerCase().includes(q) ||
        u.location?.state?.toLowerCase().includes(q) ||
        u.location?.country?.toLowerCase().includes(q);

      // 2. Type Filter
      const matchesType =
        typeFilter === "all" ||
        u.type?.toLowerCase() === typeFilter.toLowerCase();

      // 3. State Filter
      const matchesState =
        stateFilter === "all" ||
        u.location?.state?.toLowerCase() === stateFilter.toLowerCase();

      // 4. Status Filter (default shows active/all according to student view)
      const matchesStatus =
        statusFilter === "all" ||
        u.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesType && matchesState && matchesStatus;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === "name_asc") {
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "name_desc") {
        return (b.name || "").localeCompare(a.name || "");
      }
      if (sortBy === "colleges_desc") {
        const countA = a.collegesCount ?? (a.colleges?.length || 0);
        const countB = b.collegesCount ?? (b.colleges?.length || 0);
        return countB - countA;
      }
      if (sortBy === "colleges_asc") {
        const countA = a.collegesCount ?? (a.colleges?.length || 0);
        const countB = b.collegesCount ?? (b.colleges?.length || 0);
        return countA - countB;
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
  }, [universities, search, typeFilter, stateFilter, statusFilter, sortBy]);

  // Paginated slice
  const totalItems = filteredAndSorted.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedUniversities = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#118a7e] uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4 text-[#3baea0]" />
              <span>Medical Higher Education Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1f6f78] tracking-tight">
              Explore Universities
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed font-medium">
              Discover accredited medical universities across India and abroad, inspect their
              affiliated colleges, admission eligibility, and counselling details.
            </p>
          </div>

          {/* Counts & View Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 bg-white border border-[#93e4c1]/60 rounded-2xl text-center shadow-2xs">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Total Universities
              </span>
              <span className="text-xl font-black text-[#1f6f78] font-mono-numbers">
                {universities.length}
              </span>
            </div>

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
        searchPlaceholder="Search universities by name, code, or city..."
        filters={{
          type: typeFilter,
          state: stateFilter,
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
        <Loading message="Loading universities directory..." />
      ) : error ? (
        <ErrorMessage
          title="Could not load universities"
          message={error}
          onRetry={fetchUniversitiesData}
        />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          title="No Universities Found"
          message={
            search || typeFilter !== "all" || stateFilter !== "all"
              ? "We couldn't find any universities matching your specific search or filter criteria."
              : "No university records are currently available."
          }
          icon={SearchX}
          actionText="Clear All Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <>
          {/* Card View vs Table View */}
          {view === "card" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedUniversities.map((uni) => (
                <UniversityCard
                  key={uni._id}
                  university={uni}
                  onViewDetails={(u) => router.push(`/universities/${u._id}`)}
                />
              ))}
            </div>
          ) : (
            <UniversityTable
              universities={paginatedUniversities}
              onViewDetails={(u) => router.push(`/universities/${u._id}`)}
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
    </div>
  );
}
