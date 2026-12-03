"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/contact/ContactForm";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronDown,
  HelpCircle,
  Headphones,
} from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "How are choices allocated in Round 1 vs Round 2?",
    a: "Round 1 processes all locked choices based on All India NEET-UG Rank and Category quota. Candidates with Round 1 seats can either report to join or opt for Free Exit / Upgrade in Round 2.",
  },
  {
    q: "What documents must be verified during counselling?",
    a: "NEET Admit Card & Scorecard, Class 10 & 12 Marksheets/Certificates, Domicile Certificate (for State Quota), Category Certificate (SC/ST/OBC-NCL/EWS if applicable), and Government Photo ID (Aadhaar/Passport).",
  },
  {
    q: "Can I edit my choices after locking?",
    a: "Once choice locking is confirmed, choices cannot be modified for that round. However, fresh choice filling opens prior to subsequent rounds for eligible candidates.",
  },
  {
    q: "What should I do if my payment or choice submission fails?",
    a: "Immediately note your Transaction ID or Application Number and file an inquiry using the contact form below. Technical support investigates within 2 business hours during active counselling windows.",
  },
];

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 space-y-12 pb-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>National Candidate Support & Grievance Directorate</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Candidate Helpdesk & Inquiries
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Have questions regarding choice filling deadlines, quota verification, or college reporting? Reach out to our admissions helpline or submit a direct inquiry below.
            </p>
          </div>
        </section>

        {/* Info Grid & Form */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left 1 Col: Directorate Contact Details */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Direct Contact Channels</h2>
                  <p className="text-xs text-slate-500">Official Directorate Liaison Officers</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Toll-Free Helpline
                      </span>
                      <p className="text-sm font-bold text-slate-900">+91 1800-11-MBBS (6227)</p>
                      <p className="text-[11px] text-slate-500">Mon &ndash; Sat (09:00 AM &ndash; 06:00 PM)</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Official Desk Email
                      </span>
                      <p className="text-sm font-bold text-slate-900">counselling.helpdesk@mohfw.gov.in</p>
                      <p className="text-[11px] text-slate-500">Responses guaranteed within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Directorate Headquarters
                      </span>
                      <p className="text-xs font-bold text-slate-900 leading-snug">
                        National Medical Admissions Directorate, Nirman Bhawan, Maulana Azad Road, New Delhi &ndash; 110011
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Hours Box */}
              <div className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold">
                  <Clock className="w-4 h-4" />
                  <span>Counselling Window Active</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  During active Round 1 and Round 2 locking windows, emergency desks operate extended hours until 11:59 PM.
                </p>
              </div>

              {/* Security & Verification Assurance */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Government Portal</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  All candidate communications submitted through this portal are encrypted and tracked directly by the counselling administration.
                </p>
              </div>
            </div>

            {/* Right 2 Cols: 4-Field Inquiry Submission Form */}
            <div className="lg:col-span-2">
              <ContactForm />
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm space-y-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-xl font-bold text-slate-900">Frequently Asked Counselling Questions</h2>
                <p className="text-xs sm:text-sm text-slate-500">Quick answers to common candidate scenarios</p>
              </div>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-2xl overflow-hidden transition"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-50 cursor-pointer font-bold text-xs sm:text-sm text-slate-900"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? "rotate-180 text-indigo-600" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="p-4 bg-white text-xs text-slate-600 border-t border-slate-100 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
