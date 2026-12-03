"use client";

import React, { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UniversityExplorer from "@/components/universities/UniversityExplorer";

export default function UniversitiesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Suspense fallback={<div className="h-20 bg-white border-b border-[#DCE4F0]" />}>
        <Navbar />
      </Suspense>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <UniversityExplorer />
      </main>

      <Footer />
    </div>
  );
}
