"use client";

import React, { useState, useEffect } from "react";
import api, { API_BASE_URL } from "@/lib/api";
import axios from "axios";
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  Phone,
  MessageSquare,
  Sparkles,
  RefreshCw,
} from "lucide-react";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [serverError, setServerError] = useState("");

  // Optional: Auto-fill if student is already signed in
  useEffect(() => {
    try {
      const stored = localStorage.getItem("student_user") || localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        setFormData((prev) => ({
          ...prev,
          name: prev.name || u.name || "",
          email: prev.email || u.email || "",
          phone: prev.phone || u.phone || "",
        }));
      }
    } catch {}
  }, []);

  // Validation Rules
  const validateField = (field, value) => {
    let err = "";

    if (field === "name") {
      const trimmed = value.trim();
      if (!trimmed) {
        err = "Full name is required.";
      } else if (trimmed.length < 2) {
        err = "Name must be at least 2 characters.";
      } else if (trimmed.length > 100) {
        err = "Name cannot exceed 100 characters.";
      } else if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
        err = "Name should only contain letters, spaces, and valid punctuation.";
      }
    }

    if (field === "email") {
      const trimmed = value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!trimmed) {
        err = "Email address is required.";
      } else if (!emailRegex.test(trimmed)) {
        err = "Please enter a valid email address (e.g. name@domain.com).";
      }
    }

    if (field === "phone") {
      const trimmed = value.trim();
      const digitsOnly = trimmed.replace(/\D/g, "");
      const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;
      if (!trimmed) {
        err = "Phone number is required.";
      } else if (!phoneRegex.test(trimmed) || digitsOnly.length < 7 || digitsOnly.length > 15) {
        err = "Please enter a valid phone number (7 to 15 digits).";
      }
    }

    if (field === "description") {
      const trimmed = value.trim();
      if (!trimmed) {
        err = "Description is required.";
      } else if (trimmed.length < 10) {
        err = "Description must be at least 10 characters long.";
      } else if (trimmed.length > 2000) {
        err = "Description cannot exceed 2000 characters.";
      }
    }

    return err;
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const errorMsg = validateField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: errorMsg }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Real-time clearance of errors once user begins typing valid content
    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent accidental duplicate submissions
    if (isSubmitting) return;

    setServerError("");
    setSubmitSuccess(null);

    // Validate all 4 fields
    const nameErr = validateField("name", formData.name);
    const emailErr = validateField("email", formData.email);
    const phoneErr = validateField("phone", formData.phone);
    const descErr = validateField("description", formData.description);

    const validationErrors = {
      name: nameErr,
      email: emailErr,
      phone: phoneErr,
      description: descErr,
    };

    setErrors(validationErrors);
    setTouched({ name: true, email: true, phone: true, description: true });

    if (nameErr || emailErr || phoneErr || descErr) {
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      description: formData.description.trim(),
      message: formData.description.trim(), // ensures compatibility with any legacy receivers
    };

    try {
      // POST to backend API (primary: /api/contacts, fallback: /api/contact)
      let res;
      try {
        res = await api.post("/api/contacts", payload);
      } catch (firstErr) {
        // Fallback to /api/contact or raw axios
        try {
          res = await api.post("/api/contact", payload);
        } catch {
          res = await axios.post(`${API_BASE_URL}/api/contacts`, payload);
        }
      }

      if (res.data && res.data.success) {
        setSubmitSuccess(res.data.data);
        // Clear form after successful submission
        setFormData({
          name: "",
          email: "",
          phone: "",
          description: "",
        });
        setTouched({});
        setErrors({});
      } else {
        setServerError(res.data?.message || "Failed to submit contact message. Please try again.");
      }
    } catch (err) {
      console.error("Contact submission error:", err);
      const msg =
        err.response?.data?.message ||
        "An unexpected error occurred while submitting your message. Please check your connection and try again.";
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmitSuccess(null);
    setServerError("");
    setFormData({
      name: "",
      email: "",
      phone: "",
      description: "",
    });
    setTouched({});
    setErrors({});
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/40">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Counselling Advisory & Candidate Support</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Send Us a Message
        </h2>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          Have queries regarding MBBS counselling, seat allotment, or college verification? Fill out the form below and our admissions counselors will respond promptly.
        </p>
      </div>

      {/* Success Notification Banner */}
      {submitSuccess && (
        <div className="mb-8 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-4 animate-in fade-in duration-300">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-base text-emerald-950">
                Message Received Successfully!
              </h3>
              <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
                Thank you, <strong>{submitSuccess.name}</strong>. Your inquiry has been registered in our resolution tracking system.
              </p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xs p-4 rounded-xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
                Support Reference Ticket
              </span>
              <span className="text-base font-mono font-black text-emerald-950 tracking-wider">
                {submitSuccess.ticketId || "TKT-CONFIRMED"}
              </span>
            </div>
            <p className="text-xs text-emerald-700 max-w-xs">
              A copy has been dispatched to <strong>{submitSuccess.email}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Send Another Inquiry</span>
          </button>
        </div>
      )}

      {/* Server Error Banner */}
      {serverError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold">Submission Failed</p>
            <p className="mt-0.5 text-rose-700">{serverError}</p>
          </div>
        </div>
      )}

      {/* Main 4-Field Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Row 1: Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* 1. Name */}
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
            >
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Dr. Rajesh Sharma"
                value={formData.name}
                onChange={handleChange}
                onBlur={() => handleBlur("name")}
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm rounded-xl border transition duration-150 focus:bg-white focus:outline-none ${
                  touched.name && errors.name
                    ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                    : "border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              />
            </div>
            {touched.name && errors.name && (
              <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* 2. Email */}
          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
            >
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="candidate@example.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={() => handleBlur("email")}
                disabled={isSubmitting}
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm rounded-xl border transition duration-150 focus:bg-white focus:outline-none ${
                  touched.email && errors.email
                    ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                    : "border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              />
            </div>
            {touched.email && errors.email && (
              <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>
        </div>

        {/* Row 2: Phone */}
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
          >
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={handleChange}
              onBlur={() => handleBlur("phone")}
              disabled={isSubmitting}
              className={`w-full pl-10 pr-4 py-3 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm rounded-xl border transition duration-150 focus:bg-white focus:outline-none ${
                touched.phone && errors.phone
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  : "border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            />
          </div>
          {touched.phone && errors.phone ? (
            <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.phone}</span>
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] text-slate-400">
              Include country code if outside India (e.g., +91 for India).
            </p>
          )}
        </div>

        {/* Row 3: Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="contact-description"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
            >
              Description / Query <span className="text-rose-500">*</span>
            </label>
            <span
              className={`text-[11px] font-mono font-medium ${
                formData.description.length > 2000
                  ? "text-rose-600 font-bold"
                  : formData.description.length >= 10
                  ? "text-emerald-600"
                  : "text-slate-400"
              }`}
            >
              {formData.description.length} / 2000 characters
            </span>
          </div>
          <div className="relative">
            <textarea
              id="contact-description"
              name="description"
              rows={5}
              placeholder="Please provide complete details regarding your NEET rank, counselling round, university preference, or specific issue..."
              value={formData.description}
              onChange={handleChange}
              onBlur={() => handleBlur("description")}
              disabled={isSubmitting}
              className={`w-full p-4 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm rounded-xl border transition duration-150 focus:bg-white focus:outline-none resize-y min-h-[130px] ${
                touched.description && errors.description
                  ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                  : "border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            />
          </div>
          {touched.description && errors.description && (
            <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1 font-medium animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-w-[200px] px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Your Message...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
