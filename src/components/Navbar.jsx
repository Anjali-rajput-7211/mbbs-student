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
    { name: "Universities", href: "/universities", icon: Building2 },
    { name: "Medical Colleges", href: "/colleges", icon: GraduationCap },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#DCE4F0] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#111A33] text-white flex items-center justify-center font-bold">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-black text-xl text-[#111A33]">
                MBBS<span className="text-[#5B5CE2]">Admissions</span>
              </span>
              <p className="text-[11px] font-semibold text-[#8491A7] -mt-1">
                Central Counselling Portal 2026
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
                    active
                      ? "bg-[#5B5CE2]/10 text-[#5B5CE2]"
                      : "text-[#25334D] hover:bg-[#F5F8FC] hover:text-[#5B5CE2]"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/student/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] text-sm font-bold text-[#111A33] hover:border-[#5B5CE2]"
                >
                  <User className="w-4 h-4 text-[#5B5CE2]" />
                  <span>{user.name ? user.name.split(" ")[0] : "Dashboard"}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs font-bold text-[#8491A7] hover:text-rose-600 transition px-2 py-1 cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-[#25334D] hover:bg-[#F5F8FC]"
                >
                  <LogIn className="w-4 h-4 text-[#8491A7]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#5B5CE2] hover:bg-[#494acc] text-white shadow-md shadow-[#5B5CE2]/25"
                >
                  <span>Register</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCE4F0] bg-white p-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-bold text-[#25334D] hover:bg-[#F5F8FC]"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#DCE4F0] space-y-2">
            {user ? (
              <>
                <Link
                  href="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2.5 rounded-xl bg-[#5B5CE2] text-white text-sm font-bold"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full py-2 text-center text-xs font-bold text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2.5 rounded-xl bg-[#F5F8FC] border border-[#DCE4F0] text-sm font-bold text-[#111A33]"
                >
                  Candidate Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2.5 rounded-xl bg-[#5B5CE2] text-white text-sm font-bold"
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
