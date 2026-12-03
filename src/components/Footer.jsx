import React from "react";
import Link from "next/link";
import { GraduationCap, ShieldCheck, Phone, Mail, Activity, ArrowRight, HeartHandshake } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1f6f78] text-white pt-16 pb-10 mt-auto border-t border-[#118a7e] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#118a7e]/60">
          {/* Col 1: Brand & Authority */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#3baea0] flex items-center justify-center text-white font-bold shadow-md shadow-[#3baea0]/30">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Med<span className="text-[#93e4c1]">Counsel</span>
              </span>
            </div>
            <p className="text-xs text-white/80 leading-relaxed max-w-sm">
              Official centralized MBBS counselling discovery & admissions authority for medical aspirants, institutions, and state directorates across India.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#118a7e]/50 border border-[#3baea0]/40 text-[11px] font-semibold text-[#93e4c1]">
              <span className="w-2 h-2 rounded-full bg-[#93e4c1] shadow-sm shadow-[#93e4c1]/80 animate-pulse" />
              <span>Admissions Network Operational</span>
            </div>
          </div>

          {/* Col 2: Academic Explorer */}
          <div className="space-y-3 text-xs text-white/80">
            <h4 className="font-bold text-[#93e4c1] text-xs uppercase tracking-wider">
              Academic Explorer
            </h4>
            <p><Link href="/colleges" className="hover:text-white transition">Medical Colleges Directory</Link></p>
            <p><Link href="/colleges/compare" className="hover:text-white transition">College Comparison Matrix</Link></p>
            <p><Link href="/about" className="hover:text-white transition">About Directorate</Link></p>
            <p><Link href="/colleges" className="hover:text-white transition">Seat Matrix AY 2026–27</Link></p>
          </div>

          {/* Col 3: Candidate Services */}
          <div className="space-y-3 text-xs text-white/80">
            <h4 className="font-bold text-[#93e4c1] text-xs uppercase tracking-wider">
              Candidate Services
            </h4>
            <p><Link href="/dashboard" className="hover:text-white transition">Candidate Desk</Link></p>
            <p><Link href="/student/applications/new" className="hover:text-white transition">Choice Filling Console</Link></p>
            <p><Link href="/student/appointments" className="hover:text-white transition">Book Counsellor Session</Link></p>
            <p><Link href="/student/profile" className="hover:text-white transition">Document Dossier & Profile</Link></p>
          </div>

          {/* Col 4: Helpline & Contact */}
          <div className="space-y-3 text-xs text-white/80">
            <h4 className="font-bold text-[#93e4c1] text-xs uppercase tracking-wider">
              Counselling Helpline
            </h4>
            <p>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-[#93e4c1] hover:text-white font-bold transition">
                <span>Directorate Helpdesk Inquiries</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>
            <p className="flex items-center gap-2.5 text-white/90 font-mono text-[11px]">
              <Phone className="w-3.5 h-3.5 text-[#93e4c1]" />
              <span>1800-11-MEDC (Toll Free)</span>
            </p>
            <p className="flex items-center gap-2.5 text-white/90">
              <Mail className="w-3.5 h-3.5 text-[#93e4c1]" />
              <span>support@medcounsel.org</span>
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© 2026 MedCounsel National Admissions Directorate. All rights reserved.</p>
          <div className="flex items-center gap-5 text-white/80 font-medium">
            <Link href="/about" className="hover:text-white transition">About</Link>
            <Link href="/contact" className="hover:text-white transition">Contact</Link>
            <span className="text-white/40">|</span>
            <span className="hover:text-white transition cursor-pointer">Security & Privacy</span>
            <span className="hover:text-white transition cursor-pointer">Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
