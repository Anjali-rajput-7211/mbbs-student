"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Loading from "@/components/common/Loading";
import UniversityDetails from "@/components/universities/UniversityDetails";

function UniversityDetailContent() {
  const params = useParams();
  const id = params?.id;
  return <UniversityDetails id={id} />;
}

export default function UniversityDetailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Suspense fallback={<div className="h-20 bg-white border-b border-[#DCE4F0]" />}>
        <Navbar />
      </Suspense>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<Loading message="Loading university details..." fullScreen />}>
          <UniversityDetailContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
