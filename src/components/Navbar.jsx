"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  GraduationCap,
  Building2,
  LogIn,
  User,
  LogOut,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  Phone,
  Sparkles,
  Crown,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check login state from localStorage (simple & direct like admin)
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about", icon: ShieldCheck },
    { name: "Medical Colleges", href: "/colleges", icon: GraduationCap },
    { name: "Premium Plans", href: "/student/premium-plans", icon: Crown, highlight: true },
    { name: "Contact", href: "/contact", icon: Phone },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          {/* Logo & Brand Identity (HealthPlus Style) */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#3baea0] text-white flex items-center justify-center font-bold shadow-md shadow-[#3baea0]/25 transition-transform group-hover:scale-105">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-[#1f6f78]">
                  Med<span className="text-[#3baea0]">Counsel</span>
                </span>
                <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#93e4c1]/30 text-[#118a7e] border border-[#93e4c1]">
                  Admissions
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 -mt-0.5">
                Central Medical Counselling Authority
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer ${active
                    ? link.highlight
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/25 ring-1 ring-amber-400"
                      : "bg-[#dcf5eb] text-[#118a7e] font-extrabold shadow-xs"
                    : link.highlight
                      ? "text-amber-800 hover:text-amber-950 bg-gradient-to-r from-amber-50 to-amber-100/90 hover:from-amber-100 hover:to-amber-200 border border-amber-300/80 shadow-xs"
                      : "text-slate-600 hover:text-[#118a7e] hover:bg-[#dcf5eb]/40"
                    }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-3.5 h-3.5 ${active
                        ? link.highlight
                          ? "text-amber-100"
                          : "text-[#3baea0]"
                        : link.highlight
                          ? "text-amber-600"
                          : "text-slate-500"
                        }`}
                    />
                  )}
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Auth Buttons / Candidate Console CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#1f6f78] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#1f6f78]/20 transition cursor-pointer"
                >
                  <div className="w-5 h-5 rounded-full bg-[#3baea0] text-white flex items-center justify-center text-[10px] font-black">
                    {user.name ? user.name.charAt(0).toUpperCase() : "C"}
                  </div>
                  <span>Candidate Console</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#1f6f78] hover:text-[#118a7e] hover:bg-[#dcf5eb]/50 transition cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-slate-400" />
                  <span>Candidate Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold bg-[#3baea0] hover:bg-[#118a7e] text-white shadow-md shadow-[#3baea0]/25 transition active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Register Free</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-md p-4 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${active
                    ? link.highlight
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/25"
                      : "bg-indigo-50 text-indigo-600 font-extrabold"
                    : link.highlight
                      ? "text-amber-800 bg-amber-50/90 border border-amber-200"
                      : "text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 ${active
                        ? link.highlight
                          ? "text-amber-100"
                          : "text-indigo-600"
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
          </div>

          <div className="pt-3 border-t border-slate-200/80 space-y-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-md shadow-slate-900/15"
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Open Candidate Console</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full py-2 text-center text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
