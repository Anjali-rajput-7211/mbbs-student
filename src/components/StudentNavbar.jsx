"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, Menu, Sparkles } from "lucide-react";

export default function StudentNavbar({ onToggleSidebar }) {
  const router = useRouter();
  const [userName, setUserName] = useState("Candidate");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        if (u.name) setUserName(u.name);
      } catch {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#DCE4F0] px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-[#25334D] hover:bg-[#F5F8FC]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm sm:text-base font-bold text-[#111A33]">
            Welcome, {userName}
          </h1>
          <p className="text-[11px] text-[#8491A7] hidden sm:block">
            MBBS Central Counselling 2026 Session
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/student/applications/new"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5B5CE2] hover:bg-[#494acc] text-white text-xs font-bold shadow-xs transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Apply Now</span>
        </Link>

        <Link
          href="/student/profile"
          className="flex items-center gap-2 p-1.5 px-3 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] text-xs font-bold text-[#111A33] hover:border-[#5B5CE2]"
        >
          <User className="w-3.5 h-3.5 text-[#5B5CE2]" />
          <span className="hidden md:inline">{userName}</span>
        </Link>

        <button
          onClick={handleLogout}
          className="p-2 rounded-xl text-[#8491A7] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
