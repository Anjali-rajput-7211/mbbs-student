import React from "react";
import Link from "next/link";
import { GraduationCap, ShieldCheck, Phone, Mail, HelpCircle, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#111A33] text-white pt-14 pb-10 border-t border-[#111A33]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-white/10">
          {/* Brand and Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#5B5CE2] flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">
                MBBS<span className="text-[#5B5CE2]">Admissions</span>
              </span>
            </div>
            <p className="text-xs text-[#8491A7] leading-relaxed">
              Official centralized counselling and allotment discovery platform for undergraduate and postgraduate medical aspirants across India.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#8491A7]">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>MCC & State Counselling Compliant</span>
            </div>
          </div>

          {/* Academic Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Explore Academics
            </h4>
            <ul className="space-y-2.5 text-xs text-[#8491A7]">
              <li>
                <Link href="/universities" className="hover:text-white transition">
                  Participating Universities
                </Link>
              </li>
              <li>
                <Link href="/colleges" className="hover:text-white transition">
                  Medical Colleges Directory
                </Link>
              </li>
              <li>
                <Link href="/colleges?quota=Govt" className="hover:text-white transition">
                  Government Medical Colleges
                </Link>
              </li>
              <li>
                <Link href="/colleges?quota=Private" className="hover:text-white transition">
                  Private & Deemed Universities
                </Link>
              </li>
            </ul>
          </div>

          {/* Student Access */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Candidate Services
            </h4>
            <ul className="space-y-2.5 text-xs text-[#8491A7]">
              <li>
                <Link href="/student/dashboard" className="hover:text-white transition">
                  Candidate Dashboard
                </Link>
              </li>
              <li>
                <Link href="/student/applications/new" className="hover:text-white transition">
                  Apply for Counselling
                </Link>
              </li>
              <li>
                <Link href="/student/profile" className="hover:text-white transition">
                  NEET Profile & Verification
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Candidate Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Helpline */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Counselling Helpline
            </h4>
            <p className="text-xs text-[#8491A7] mb-3">
              Official candidate helpline desk active Monday through Saturday (9 AM - 6 PM).
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span>+91 1800-MBBS-HELP</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-[#5B5CE2]" />
                <span>admissions@mbbscounselling.gov.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8491A7]">
          <p>© 2026 Central Medical Counselling Board. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-white cursor-pointer transition">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition">Terms of Service</span>
            <span className="hover:text-white cursor-pointer transition">Seat Matrix Archive</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
