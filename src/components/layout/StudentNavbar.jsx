"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Bell,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Search,
} from "lucide-react";

export default function StudentNavbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DCE4F0] px-4 sm:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Toggle mobile sidebar */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-[#25334D] hover:bg-[#F5F8FC] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-sm sm:text-base font-extrabold text-[#111A33]">
            Welcome, {user?.name || "Candidate"}
          </h1>
          <p className="text-[11px] text-[#8491A7] hidden sm:block">
            MBBS Central Counselling 2026 Session
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Links */}
        <Link
          href="/student/applications/new"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5B5CE2] hover:bg-[#4a4bc9] text-white text-xs font-bold shadow-sm shadow-[#5B5CE2]/20 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Apply Now</span>
        </Link>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#F5F8FC] border border-transparent hover:border-[#DCE4F0] transition cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#111A33] text-white flex items-center justify-center font-bold text-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : "C"}
            </div>
            <span className="text-xs font-bold text-[#111A33] hidden md:inline-block max-w-[120px] truncate">
              {user?.name || "Student"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#8491A7]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-[#DCE4F0] rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2 border-b border-[#DCE4F0]/60">
                <p className="text-xs font-bold text-[#111A33] truncate">{user?.name}</p>
                <p className="text-[11px] text-[#8491A7] truncate">{user?.email}</p>
              </div>

              <Link
                href="/student/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#25334D] hover:bg-[#F5F8FC] hover:text-[#5B5CE2]"
              >
                <User className="w-4 h-4 text-[#8491A7]" />
                <span>My Profile</span>
              </Link>

              <button
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
