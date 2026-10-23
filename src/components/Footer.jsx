import React from "react";
import Link from "next/link";
import { GraduationCap, ShieldCheck, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#111A33] text-white pt-12 pb-8 mt-auto border-t border-[#111A33]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#5B5CE2] flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">
                MBBS<span className="text-[#5B5CE2]">Admissions</span>
              </span>
            </div>
            <p className="text-xs text-[#8491A7] leading-relaxed">
              Official centralized MBBS counselling discovery portal for undergraduate and postgraduate medical aspirants across India.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2.5 text-xs text-[#8491A7]">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Academic Explorer
            </h4>
            <p><Link href="/universities" className="hover:text-white">Medical Universities</Link></p>
            <p><Link href="/colleges" className="hover:text-white">Participating Colleges</Link></p>
            <p><Link href="/colleges" className="hover:text-white">Seat Matrix 2026</Link></p>
          </div>

          {/* Col 3 */}
          <div className="space-y-2.5 text-xs text-[#8491A7]">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Candidate Services
            </h4>
            <p><Link href="/student/dashboard" className="hover:text-white">Candidate Dashboard</Link></p>
            <p><Link href="/student/applications/new" className="hover:text-white">New Application</Link></p>
            <p><Link href="/student/profile" className="hover:text-white">NEET Verification</Link></p>
            <p><Link href="/login" className="hover:text-white">Student Sign In</Link></p>
          </div>

          {/* Col 4 */}
          <div className="space-y-2.5 text-xs text-[#8491A7]">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Counselling Helpline
            </h4>
            <p className="flex items-center gap-2 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-[#5B5CE2]" />
              <span>+91 1800-MBBS-HELP</span>
            </p>
            <p className="flex items-center gap-2 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-[#5B5CE2]" />
              <span>helpdesk@mbbscounselling.gov.in</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8491A7]">
          <p>© 2026 MBBS Central Counselling. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer">Terms & Conditions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
