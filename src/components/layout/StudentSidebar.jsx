"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  LogOut,
  ChevronRight,
  Headphones,
  UserCheck,
  Calendar,
  ArrowLeft,
  Home,
  Compass,
} from "lucide-react";

function SidebarNavLinks({ mobileClose }) {
  const pathname = usePathname();
  const router = useRouter();

  // Categorized Navigation Groups matching Ultra-Premium Guidelines
  const navGroups = [
    {
      groupTitle: "CANDIDATE DESK",
      items: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      groupTitle: "COUNSELLING SERVICES",
      items: [
        { name: "Counselling", href: "/student/counselling", icon: Headphones },
        { name: "Appointments", href: "/student/appointments", icon: Calendar },
        { name: "My Counsellors", href: "/student/counselling/assignments", icon: UserCheck },
      ],
    },
    {
      groupTitle: "EXPLORE & DISCOVER",
      items: [
        { name: "My Applications", href: "/student/applications", icon: FileText },
        { name: "Choice Filling", href: "/student/applications/new", icon: PlusCircle, badge: "New" },
      ],
    },
    {
      groupTitle: "NAVIGATION",
      items: [
        {
          name: "Back to Home",
          label: "← Back to Home",
          sublabel: "Return to Main Portal",
          href: "/",
          icon: Home,
          isBackButton: true,
        },
      ],
    },
  ];

  const isItemActive = (item) => {
    if (item.isBackButton) return false;

    // 1. Dashboard
    if (item.href === "/dashboard") {
      return (
        pathname === "/dashboard" ||
        pathname === "/student/dashboard" ||
        pathname === "/dashborad"
      );
    }

    // 2. Choice Filling
    if (item.href === "/student/applications/new") {
      return pathname === "/student/applications/new";
    }

    // 3. My Applications
    if (item.href === "/student/applications") {
      return (
        pathname === "/student/applications" ||
        (pathname.startsWith("/student/applications/") &&
          pathname !== "/student/applications/new")
      );
    }

    // 4. My Counsellors
    if (item.href === "/student/counselling/assignments") {
      return (
        pathname === "/student/counselling/assignments" ||
        pathname.startsWith("/student/counselling/assignments/")
      );
    }

    // 5. Counselling
    if (item.href === "/student/counselling") {
      return (
        pathname === "/student/counselling" ||
        (pathname.startsWith("/student/counselling/") &&
          !pathname.startsWith("/student/counselling/assignments"))
      );
    }

    // 6. Appointments
    if (item.href === "/student/appointments") {
      return (
        pathname === "/student/appointments" ||
        pathname.startsWith("/student/appointments/")
      );
    }

    return pathname === item.href;
  };

  const handleNavClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    router.push(href);
    if (typeof mobileClose === "function") {
      mobileClose();
    }
  };

  return (
    <div className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.groupTitle} className="space-y-1.5">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-[#93e4c1]">
            {group.groupTitle}
          </p>

          <nav className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);

              if (item.isBackButton) {
                return (
                  <div key={item.name} className="pt-1">
                    <Link
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer group bg-[#118a7e] hover:bg-[#3baea0] text-white border-[#3baea0]/40 shadow-sm active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-1 text-[#93e4c1] group-hover:text-white" />
                        <div className="text-left">
                          <span className="block leading-none">{item.label || item.name}</span>
                          {item.sublabel && (
                            <span className="text-[10px] text-[#93e4c1]/80 group-hover:text-white/90 block mt-0.5 font-normal">
                              {item.sublabel}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 cursor-pointer ${active
                    ? "bg-[#3baea0] text-[#133336] font-black shadow-md shadow-[#3baea0]/30"
                    : "text-white/85 hover:bg-[#118a7e]/70 hover:text-white font-medium"
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#133336]" : "text-[#93e4c1]"}`} />
                    <span>{item.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge && !active && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#93e4c1] text-[#133336]">
                        {item.badge}
                      </span>
                    )}
                    {active && <ChevronRight className="w-3.5 h-3.5 text-[#133336]" />}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );
}

export default function StudentSidebar({ mobileClose }) {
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
      } catch { }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student_token");
    localStorage.removeItem("user");
    localStorage.removeItem("student_user");
    if (typeof mobileClose === "function") {
      mobileClose();
    }
    router.push("/login");
  };

  return (
    <aside className="w-64 bg-[#1f6f78] border-r border-[#118a7e] text-white/90 h-full flex flex-col justify-between p-4 shrink-0 select-none overflow-y-auto shadow-lg">
      <div className="space-y-5">
        {/* Candidate Identity Card */}
        <div className="bg-[#118a7e]/60 border border-[#3baea0]/40 rounded-2xl p-3.5 space-y-1.5 shadow-sm text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#93e4c1] shadow-sm shadow-[#93e4c1]/80 animate-pulse" />
              <span className="text-[10px] font-extrabold text-[#93e4c1] uppercase tracking-wider">
                Candidate Account
              </span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3baea0] text-[#133336]">
              NEET-UG
            </span>
          </div>
          <p className="text-sm font-bold text-white truncate">{userName}</p>
          <p className="text-xs text-[#93e4c1]/80 truncate">{userEmail || "candidate@mbbs.org"}</p>
        </div>

        {/* Categorized Navigation Groups in Suspense boundary */}
        <Suspense fallback={<div className="h-40" />}>
          <SidebarNavLinks mobileClose={mobileClose} />
        </Suspense>
      </div>

      {/* Footer Sign Out */}
      <div className="pt-4 border-t border-[#118a7e] mt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:text-white border border-transparent hover:border-rose-500/20 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
