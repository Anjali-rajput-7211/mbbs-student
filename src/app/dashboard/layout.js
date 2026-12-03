"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StudentSidebar from "@/components/StudentSidebar";
import StudentNavbar from "@/components/StudentNavbar";
import { RefreshCw } from "lucide-react";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);

  // Check auth
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("student_token")
        : null;
    if (!token) {
      router.push("/login");
    } else {
      setCheckedAuth(true);
    }
  }, [router]);

  if (!checkedAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-8 text-center text-xs font-bold text-slate-400">
        <div>Authenticating candidate session...</div>
        <div style={{ display: "none" }}>{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4fbf9] flex flex-col">
      {/* Top Admin Header */}
      <StudentNavbar onToggleSidebar={() => setMobileOpen(!mobileOpen)} />

      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar (Fixed while main content scrolls) */}
        <div className="hidden lg:block w-64 fixed top-16 left-0 bottom-0 z-30">
          <StudentSidebar />
        </div>

        {/* Desktop Spacer to prevent main content from hiding behind fixed sidebar */}
        <div className="hidden lg:block w-64 shrink-0 pointer-events-none" aria-hidden="true" />

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#1f6f78]/60 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50 h-full w-64">
              <StudentSidebar mobileClose={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Admin-style Sub-header / Breadcrumb Bar */}
          <div className="bg-white border-b border-[#93e4c1]/40 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-16 z-20 shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-500">
              <span
                onClick={() => router.push("/dashboard")}
                className="hover:text-[#118a7e] cursor-pointer font-medium"
              >
                Candidate Desk
              </span>
              <span className="text-[#93e4c1]">/</span>
              <span className="text-[#1f6f78] font-bold capitalize">Dashboard Overview</span>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold text-[#1f6f78] hover:bg-[#dcf5eb] rounded-full transition border border-[#93e4c1]/60 shadow-2xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#3baea0]" />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>
          </div>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
