"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  User,
  FileText,
  PlusCircle,
  Building2,
  GraduationCap,
  LogOut,
  ChevronRight,
} from "lucide-react";

export default function StudentSidebar({ mobileClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState("Candidate");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u.name) setUserName(u.name);
        if (u.email) setUserEmail(u.email);
      } catch {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { name: "My Profile", href: "/student/profile", icon: User },
    { name: "My Applications", href: "/student/applications", icon: FileText },
    { name: "New Application", href: "/student/applications/new", icon: PlusCircle, highlight: true },
    { name: "Universities", href: "/universities", icon: Building2 },
    { name: "Medical Colleges", href: "/colleges", icon: GraduationCap },
  ];

  return (
    <aside className="w-64 bg-[#111A33] text-white min-h-screen flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-6">
        {/* Brand */}
        <Link href="/" onClick={mobileClose} className="flex items-center gap-3 px-2 pt-2 pb-1">
          <div className="w-9 h-9 rounded-xl bg-[#5B5CE2] flex items-center justify-center font-bold">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-base text-white">MBBS Portal</span>
            <span className="text-[10px] text-[#8491A7] block font-bold uppercase tracking-wider">
              Student Desk
            </span>
          </div>
        </Link>

        {/* User Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold text-[#8491A7] uppercase tracking-wider block">
            Candidate
          </span>
          <p className="text-sm font-bold text-white truncate">{userName}</p>
          <p className="text-xs text-[#8491A7] truncate">{userEmail || "Registered Student"}</p>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={mobileClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                  active
                    ? "bg-[#5B5CE2] text-white shadow-xs"
                    : item.highlight
                    ? "bg-white/5 text-[#5B5CE2] hover:bg-white/10 hover:text-white border border-[#5B5CE2]/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>
                {active && <ChevronRight className="w-3.5 h-3.5" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
