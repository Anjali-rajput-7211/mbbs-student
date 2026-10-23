"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  User,
  FileText,
  PlusCircle,
  Building2,
  GraduationCap,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

export default function StudentSidebar({ mobileClose }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const links = [
    {
      name: "Dashboard",
      href: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Candidate Profile",
      href: "/student/profile",
      icon: User,
    },
    {
      name: "My Applications",
      href: "/student/applications",
      icon: FileText,
    },
    {
      name: "New Application",
      href: "/student/applications/new",
      icon: PlusCircle,
      highlight: true,
    },
    {
      name: "Explore Universities",
      href: "/universities",
      icon: Building2,
    },
    {
      name: "Explore Colleges",
      href: "/colleges",
      icon: GraduationCap,
    },
  ];

  const isActive = (href) => {
    if (href === "/student/applications") {
      return pathname === "/student/applications" || (pathname.startsWith("/student/applications/") && pathname !== "/student/applications/new");
    }
    return pathname === href;
  };

  return (
    <aside className="w-64 bg-[#111A33] text-white min-h-screen flex flex-col justify-between p-4 shrink-0 border-r border-[#111A33]">
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={mobileClose}
          className="flex items-center gap-3 px-2 pt-2 pb-1 group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#5B5CE2] text-white flex items-center justify-center font-bold shadow-md shadow-[#5B5CE2]/30">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-white block">
              MBBS<span className="text-[#5B5CE2]">Desk</span>
            </span>
            <span className="text-[10px] text-[#8491A7] uppercase font-bold tracking-wider">
              Candidate Portal
            </span>
          </div>
        </Link>

        {/* Candidate Profile Widget */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#8491A7] uppercase tracking-wider">
              Candidate
            </span>
            {user?.isVerified ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3" />
                Verified
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                Active
              </span>
            )}
          </div>
          <p className="text-sm font-bold text-white truncate">
            {user?.name || "Student Applicant"}
          </p>
          <p className="text-xs text-[#8491A7] truncate">
            {user?.email || "applicant@example.com"}
          </p>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={mobileClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? "bg-[#5B5CE2] text-white shadow-md shadow-[#5B5CE2]/25"
                    : link.highlight
                    ? "bg-white/5 text-[#5B5CE2] hover:bg-white/10 hover:text-white border border-[#5B5CE2]/30"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </div>
                {active && <ChevronRight className="w-3.5 h-3.5" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout button at bottom */}
      <div className="pt-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
