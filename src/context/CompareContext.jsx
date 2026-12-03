"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";

const CompareContext = createContext(null);

const STORAGE_KEY = "medcounsel_compare_colleges";

export function CompareProvider({ children }) {
  const [selectedColleges, setSelectedColleges] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Safe hydration from localStorage on client-side mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSelectedColleges(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to read comparison colleges from storage:", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Sync to localStorage whenever selectedColleges changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedColleges));
    } catch (e) {
      console.warn("Failed to persist comparison colleges to storage:", e);
    }
  }, [selectedColleges, isLoaded]);

  // Memoized array of selected IDs for fast lookups
  const selectedIds = useMemo(() => {
    return selectedColleges.map((c) => (typeof c === "object" ? c._id || c.id : c)).filter(Boolean);
  }, [selectedColleges]);

  // Check if a college is selected
  const isCollegeSelected = useCallback(
    (collegeId) => {
      if (!collegeId) return false;
      const strId = String(collegeId);
      return selectedIds.some((id) => String(id) === strId);
    },
    [selectedIds]
  );

  // Add a college (prevents duplicate addition, supports any number of colleges)
  const addCollege = useCallback((college) => {
    if (!college) return;
    const targetId = String(college._id || college.id || college);
    setSelectedColleges((prev) => {
      const exists = prev.some((c) => String(c._id || c.id || c) === targetId);
      if (exists) return prev;
      return [...prev, college];
    });
  }, []);

  // Remove a college by ID
  const removeCollege = useCallback((collegeId) => {
    if (!collegeId) return;
    const strId = String(collegeId);
    setSelectedColleges((prev) =>
      prev.filter((c) => String(c._id || c.id || c) !== strId)
    );
  }, []);

  // Toggle selection
  const toggleCollege = useCallback((college) => {
    if (!college) return;
    const targetId = String(college._id || college.id || college);
    setSelectedColleges((prev) => {
      const exists = prev.some((c) => String(c._id || c.id || c) === targetId);
      if (exists) {
        return prev.filter((c) => String(c._id || c.id || c) !== targetId);
      } else {
        return [...prev, college];
      }
    });
  }, []);

  // Clear all selections
  const clearAll = useCallback(() => {
    setSelectedColleges([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      selectedColleges,
      selectedIds,
      count: selectedColleges.length,
      isCollegeSelected,
      addCollege,
      removeCollege,
      toggleCollege,
      clearAll,
      isLoaded,
    }),
    [
      selectedColleges,
      selectedIds,
      isCollegeSelected,
      addCollege,
      removeCollege,
      toggleCollege,
      clearAll,
      isLoaded,
    ]
  );

  return (
    <CompareContext.Provider value={value}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
