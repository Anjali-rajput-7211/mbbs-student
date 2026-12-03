"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  User,
  LogOut,
  Menu,
  Sparkles,
  GraduationCap,
  Crown,
  Bell,
  ChevronDown,
  CheckCircle2,
  FileText,
  ShieldCheck,
  ExternalLink,
  Clock,
} from "lucide-react";

export default function StudentNavbar({ onToggleSidebar }) {
  const router = useRouter();
  const pathname = usePathname();
  const isPlansActive = pathname?.startsWith("/student/premium-plans");

  const [userName, setUserName] = useState("Candidate");
  const [userEmail, setUserEmail] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Round 1 Seat Allotment Matrix Updated",
      time: "10 mins ago",
      read: false,
      type: "allotment",
    },
    {
      id: 2,
      title: "Counselling Appointment Confirmed",
      time: "2 hours ago",
      read: false,
      type: "session",
    },
    {
      id: 3,
      title: "NEET UG Document Verification Open",
      time: "1 day ago",
      read: true,
      type: "info",
    },
  ]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        if (u.name) setUserName(u.name);
        if (u.email) setUserEmail(u.email);
      } catch { }
    }
  }, []);

  // Close popups on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student_token");
    localStorage.removeItem("user");
    localStorage.removeItem("student_user");
    router.push("/login");
  };

  const userInitial = userName ? userName.charAt(0).toUpperCase() : "C";

  return (
    <header className="h-16 bg-[#1f6f78] border-b border-[#118a7e] text-white px-3 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm select-none">
      {/* Left: Mobile Toggle & MedCounsel Brand */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 sm:p-2 rounded-full text-white/80 hover:text-white hover:bg-[#118a7e] transition cursor-pointer lg:hidden shrink-0"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/dashboard" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#3baea0] shadow-md shadow-[#3baea0]/25 flex items-center justify-center font-bold text-white transition-transform group-hover:scale-105 shrink-0">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-white truncate">
                Med<span className="text-[#93e4c1]">Counsel</span>
              </span>
              <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#118a7e] text-[#93e4c1] border border-[#3baea0]/40">
                Candidate Desk
              </span>
            </div>
            <p className="text-[11px] text-[#93e4c1]/70 font-medium hidden md:block leading-tight">
              National MBBS Admissions Directorate
            </p>
          </div>
        </Link>
      </div>

      {/* Right: Academic Year, Premium Plans, Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0">
        {/* Live Academic Year Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#118a7e]/60 border border-[#3baea0]/40 text-xs font-semibold text-[#93e4c1] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#93e4c1] shadow-sm shadow-[#93e4c1]/80 animate-pulse" />
          <span>AY 2026–27 Live Cycle</span>
        </div>

        {/* Premium Plans Navigation Pill */}
        <Link
          href="/student/premium-plans"
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 ${isPlansActive
            ? "bg-[#3baea0] text-white shadow-md shadow-[#3baea0]/30 ring-2 ring-[#93e4c1]"
            : "bg-[#118a7e] hover:bg-[#3baea0] text-[#93e4c1] hover:text-white border border-[#93e4c1]/50 shadow-xs"
            }`}
          title="Explore Premium Subscription Plans"
        >
          <Crown className={`w-3.5 h-3.5 shrink-0 ${isPlansActive ? "text-amber-200" : "text-amber-400"}`} />
          <span className="font-semibold tracking-wide">
            <span className="hidden xs:inline">Premium </span>Plans
          </span>
        </Link>

        {/* Quick New Choice Button */}
        <Link
          href="/student/applications/new"
          className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>New Choice</span>
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-full text-white/80 hover:text-white hover:bg-[#118a7e] border border-transparent hover:border-[#3baea0]/30 transition cursor-pointer relative"
            title="Notifications"
            aria-label="View Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-[#1f6f78] animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#1f6f78] border border-[#118a7e] rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-3 bg-[#118a7e] border-b border-[#3baea0]/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 text-[10px] font-extrabold border border-rose-400/30">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-semibold text-[#93e4c1] hover:text-white transition cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#118a7e]/60">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 flex items-start gap-3 transition hover:bg-[#118a7e]/50 ${!item.read ? "bg-[#118a7e]/30" : ""
                      }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!item.read ? "bg-[#93e4c1]" : "bg-white/40"
                        }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs ${!item.read ? "font-bold text-white" : "text-white/80"}`}>
                        {item.title}
                      </p>
                      <span className="text-[10px] text-[#93e4c1]/80 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3 inline" />
                        {item.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 bg-[#118a7e] border-t border-[#3baea0]/30 text-center">
                <Link
                  href="/student/counselling"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-bold text-[#93e4c1] hover:text-white hover:underline"
                >
                  View All Counselling Alerts &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar & Interactive Dropdown Menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#118a7e] border border-[#3baea0]/40 hover:bg-[#3baea0] text-xs font-bold text-white transition cursor-pointer"
            aria-label="User Profile Menu"
          >
            <div className="w-6 h-6 rounded-full bg-[#3baea0] text-white flex items-center justify-center text-xs font-black shadow-xs">
              {userInitial}
            </div>
            <span className="hidden md:inline font-semibold text-white max-w-[110px] truncate">
              {userName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#93e4c1] hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-[#1f6f78] border border-[#118a7e] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* User Identity Header */}
              <div className="p-3 bg-[#118a7e] rounded-xl border border-[#3baea0]/40 mb-2">
                <p className="text-xs font-bold text-white truncate">{userName}</p>
                <p className="text-[11px] text-[#93e4c1] truncate">{userEmail || "Student Candidate"}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#93e4c1] animate-pulse" />
                  <span className="text-[10px] font-bold text-[#93e4c1] uppercase tracking-wide">
                    Candidate Portal
                  </span>
                </div>
              </div>

              {/* Menu Links */}
              <div className="space-y-1">
                <Link
                  href="/student/profile"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/90 hover:bg-[#118a7e] hover:text-white transition"
                >
                  <User className="w-4 h-4 text-[#93e4c1]" />
                  <span>My Profile & NEET Info</span>
                </Link>

                <Link
                  href="/student/applications"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/90 hover:bg-[#118a7e] hover:text-white transition"
                >
                  <FileText className="w-4 h-4 text-[#93e4c1]" />
                  <span>My Applications</span>
                </Link>

                <Link
                  href="/student/premium-plans"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-amber-300 hover:bg-[#118a7e] hover:text-amber-200 transition"
                >
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>Premium Plans</span>
                </Link>
              </div>

              <div className="my-1.5 border-t border-[#118a7e]" />

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition cursor-pointer"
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
