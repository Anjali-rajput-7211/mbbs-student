"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  GraduationCap,
  Building2,
  BookOpen,
  User,
  LogIn,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Phone,
  Crown,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about", icon: ShieldCheck },
    { name: "Medical Colleges", href: "/colleges", icon: GraduationCap },
    { name: "Premium Plans", href: "/student/premium-plans", icon: Crown, highlight: true },
    { name: "Contact", href: "/contact", icon: Phone },
  ];

  const isActive = (path) => pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE4F0] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-[#111A33] text-white flex items-center justify-center shadow-md shadow-[#111A33]/20 group-hover:bg-[#5B5CE2] transition-colors">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-[#111A33]">
                  MBBS<span className="text-[#5B5CE2]">Admissions</span>
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-[#5B5CE2]/10 text-[#5B5CE2] uppercase tracking-wider">
                  2026
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#8491A7] -mt-0.5">
                Centralized Medical Counselling Portal
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? link.highlight
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/25 ring-1 ring-amber-400"
                        : "bg-[#5B5CE2]/10 text-[#5B5CE2]"
                      : link.highlight
                      ? "text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100/80 border border-amber-300/80 shadow-xs"
                      : "text-[#25334D] hover:bg-[#F5F8FC] hover:text-[#5B5CE2]"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        active
                          ? link.highlight
                            ? "text-amber-100"
                            : "text-[#5B5CE2]"
                          : link.highlight
                          ? "text-amber-600"
                          : "text-slate-400"
                      }`}
                    />
                  )}
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/student/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] hover:border-[#5B5CE2] text-sm font-bold text-[#111A33] transition"
                >
                  <User className="w-4 h-4 text-[#5B5CE2]" />
                  <span>{user?.name ? user.name.split(" ")[0] : "Candidate Portal"}</span>
                </Link>
                <button
                  onClick={logout}
                  className="text-xs font-bold text-[#8491A7] hover:text-rose-600 transition px-2 py-1"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-[#25334D] hover:bg-[#F5F8FC] transition"
                >
                  <LogIn className="w-4 h-4 text-[#8491A7]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#5B5CE2] hover:bg-[#4849cb] text-white shadow-md shadow-[#5B5CE2]/25 transition"
                >
                  <span>Candidate Sign Up</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#25334D] hover:bg-[#F5F8FC]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#DCE4F0] bg-white px-4 pt-3 pb-6 space-y-3">
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? link.highlight
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/20"
                        : "bg-[#5B5CE2]/10 text-[#5B5CE2]"
                      : link.highlight
                      ? "text-amber-800 bg-amber-50 border border-amber-200"
                      : "text-[#25334D] hover:bg-[#F5F8FC]"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 ${
                        active
                          ? link.highlight
                            ? "text-amber-100"
                            : "text-[#5B5CE2]"
                          : link.highlight
                          ? "text-amber-600"
                          : "text-slate-400"
                      }`}
                    />
                  )}
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-[#DCE4F0] space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  href="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 text-center rounded-xl bg-[#5B5CE2] text-white text-sm font-bold"
                >
                  Go to Student Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="block w-full py-2 text-center text-sm font-bold text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 text-center rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] text-sm font-bold text-[#111A33]"
                >
                  Candidate Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 text-center rounded-xl bg-[#5B5CE2] text-white text-sm font-bold"
                >
                  Candidate Registration
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
