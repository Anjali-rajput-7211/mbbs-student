"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  FileText,
  Building2,
  GraduationCap,
  Sparkles,
  PlusCircle,
  Award,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  ExternalLink,
  BookOpen,
  Layers,
  RefreshCw,
  Users,
  Phone,
  Mail,
  MapPin,
  HelpCircle,
  Landmark,
  Headphones,
  AlertTriangle,
  WifiOff,
  Crown,
  CreditCard,
  Lock,
  Unlock,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [catalogStats, setCatalogStats] = useState({
    totalColleges: 0,
    totalUniversities: 0,
    totalCourses: 0,
  });
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);

  const getStoredToken = useCallback(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token") || localStorage.getItem("student_token");
  }, []);

  const getAuthHeaders = useCallback(() => {
    const token = getStoredToken();
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : { headers: {} };
  }, [getStoredToken]);

  const handleAuthOrNetworkError = useCallback((err) => {
    if (err?.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("student_token");
        localStorage.removeItem("user");
        localStorage.removeItem("student_user");
        if (window.location.pathname !== "/login") {
          window.location.replace("/login?session=expired");
        }
      }
      return true;
    }
    if (err?.code === "ERR_NETWORK" || !err.response) {
      setNetworkError(true);
    }
    return false;
  }, []);

  const fetchDashboardData = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);
      setNetworkError(false);

      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch { }
      }

      // 1. Fetch Applications (Authenticated)
      try {
        const resApps = await axios.get(`${API}/getMyApplications`, getAuthHeaders());
        if (resApps.data && resApps.data.success) {
          setApplications(resApps.data.data || []);
        }
      } catch (err) {
        if (handleAuthOrNetworkError(err)) return;
      }

      // 2. Fetch Profile for latest verification updates (Authenticated)
      try {
        const resProf = await axios.get(`${API}/getMyProfile`, getAuthHeaders());
        if (resProf.data && resProf.data.success) {
          setUser(resProf.data.data);
          localStorage.setItem("user", JSON.stringify(resProf.data.data));
        }
      } catch (err) {
        if (handleAuthOrNetworkError(err)) return;
      }

      // 3. Fetch Catalog entity counts (Public catalog)
      try {
        const [colRes, uniRes, crRes] = await Promise.all([
          axios.get(`${API}/getAllColleges`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/api/universities`).catch(() => ({ data: { data: [] } })),
          axios.get(`${API}/getAllCourses`).catch(() => ({ data: { data: [] } })),
        ]);

        setCatalogStats({
          totalColleges: colRes.data?.data?.length || 0,
          totalUniversities: uniRes.data?.data?.length || 0,
          totalCourses: crRes.data?.data?.length || 0,
        });
      } catch (err) {
        if (handleAuthOrNetworkError(err)) return;
      }

      // 4. Fetch Active Subscription Entitlements
      try {
        const subRes = await axios.get(`${API}/api/subscriptions/my-subscription`, getAuthHeaders());
        if (subRes.data?.success) {
          setSubscriptionInfo(subRes.data.data);
        }
      } catch { }
    } catch (err) {
      handleAuthOrNetworkError(err);
    } finally {
      setLoading(false);
    }
  }, [getStoredToken, getAuthHeaders, handleAuthOrNetworkError, router]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeApp = applications[0];

  // Filtered applications based on search and status
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchSearch =
        !searchQuery ||
        app.applicationNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.college?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.degree?.name?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = statusFilter === "all" || app.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [applications, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Network / Server Unreachable Alert */}
      {networkError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
              <WifiOff className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-amber-900">
                Backend Server Unreachable (Connection Refused)
              </p>
              <p className="text-xs text-amber-700">
                Cannot connect to the counselling API server at <code className="font-mono bg-amber-100/80 px-1.5 py-0.5 rounded text-amber-900">http://localhost:5000</code>. Please verify that the backend is started.
              </p>
            </div>
          </div>
          <button
            onClick={() => fetchDashboardData()}
            className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* 1. HealthPlus Medical Hero Operations Banner */}
      <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] border border-[#93e4c1]/60 p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden text-[#1f6f78]">
        <div className="absolute top-0 right-10 w-72 h-72 bg-[#3baea0]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#93e4c1]/60 text-[#118a7e] text-xs font-bold tracking-wide shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#3baea0] animate-pulse" />
              <span>AY 2026–27 Central Medical Counselling Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1f6f78] tracking-tight">
              Candidate Admissions Console
            </h1>
            <p className="text-xs sm:text-sm text-[#118a7e] leading-relaxed font-medium">
              Welcome back, <span className="text-[#1f6f78] font-black">{user?.name || "Candidate"}</span>. Monitor choice filings, participate in mock seat allotments, inspect medical quotas, and authenticate documents in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/student/applications/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Choice</span>
              </Link>

              <Link
                href="/colleges"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60 text-xs sm:text-sm font-bold transition cursor-pointer shadow-2xs active:scale-95"
              >
                <Building2 className="w-4 h-4 text-[#3baea0]" />
                <span>Seat Matrix</span>
              </Link>
            </div>
          </div>

          {/* Right Hero Image Card */}
          <div className="hidden lg:flex items-center gap-4 shrink-0 bg-white/90 backdrop-blur-md border border-white rounded-3xl p-3 shadow-lg">
            <div className="w-24 h-32 rounded-2xl overflow-hidden border border-[#93e4c1] shadow-xs">
              <img
                src="/images/doctor_hero.jpg"
                alt="Medical Admissions Counsellor"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="space-y-1 pr-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#dcf5eb] text-[#118a7e]">
                ONLINE NOW
              </span>
              <p className="text-xs font-black text-[#1f6f78]">Dr. Admissions Desk</p>
              <p className="text-[11px] text-slate-500">Live Verification & Allotment</p>
              <Link
                href="/student/counselling/new"
                className="inline-block text-[11px] font-bold text-[#3baea0] hover:underline pt-1"
              >
                Book 1-on-1 Guidance &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Metric KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: My Applications */}
        <div className="bg-white rounded-3xl p-6 border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group transition">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#118a7e] uppercase tracking-wider">
                Choice Filings
              </span>
              <FileText className="w-4 h-4 text-[#3baea0] group-hover:scale-110 transition" />
            </div>
            <div className="text-3xl font-black text-[#1f6f78] font-mono">
              {applications.length}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">Submitted college preferences</p>
          </div>
          <div className="text-xs text-[#118a7e] font-semibold mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>Round 1 Pool</span>
            <Link href="/student/applications" className="font-bold text-[#3baea0] hover:underline">
              Inspect Choices &rarr;
            </Link>
          </div>
        </div>

        {/* Card 2: Current Allotment Standing */}
        <div className="bg-white rounded-3xl p-6 border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group transition">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#118a7e] uppercase tracking-wider">
                Allotment Standing
              </span>
              <Award className="w-4 h-4 text-[#3baea0] group-hover:scale-110 transition" />
            </div>
            <div className="mt-1">
              {activeApp ? (
                <StatusBadge status={activeApp.status} />
              ) : (
                <span className="text-sm font-bold text-[#1f6f78]">No Choices Filed</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-2 truncate font-medium">
              {activeApp?.college?.name || "File preferences to enter Round 1"}
            </p>
          </div>
          <div className="text-xs text-[#118a7e] font-semibold mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>Current Status</span>
            {activeApp ? (
              <Link href={`/student/applications/${activeApp._id}`} className="font-bold text-[#3baea0] hover:underline">
                View Dossier &rarr;
              </Link>
            ) : (
              <Link href="/student/applications/new" className="font-bold text-[#3baea0] hover:underline">
                Apply Now &rarr;
              </Link>
            )}
          </div>
        </div>

        {/* Card 3: Candidate Verification */}
        <div className="bg-white rounded-3xl p-6 border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group transition">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#118a7e] uppercase tracking-wider">
                Verification Status
              </span>
              <ShieldCheck className="w-4 h-4 text-[#3baea0] group-hover:scale-110 transition" />
            </div>
            <div className="text-lg font-black text-[#1f6f78] mt-1">
              {user?.isVerified ? "Verified Candidate" : "Pending Verification"}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {user?.isVerified
                ? "Academic dossier authenticated"
                : "Documents under administrative review"}
            </p>
          </div>
          <div className="text-xs text-[#118a7e] font-semibold mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>Dossier Review</span>
            <Link href="/student/profile" className="font-bold text-[#3baea0] hover:underline">
              Check Profile &rarr;
            </Link>
          </div>
        </div>

        {/* Card 4: Quota & Category */}
        <div className="bg-white rounded-3xl p-6 border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group transition">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#118a7e] uppercase tracking-wider">
                Counselling Quota
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#3baea0] group-hover:scale-110 transition" />
            </div>
            <div className="text-lg font-black text-[#1f6f78] mt-1">
              {user?.category || user?.profile?.personalInfo?.category || "General (UR)"}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">All India 15% + State 85% Pool</p>
          </div>
          <div className="text-xs text-[#118a7e] font-semibold mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>National Merit</span>
            <span className="font-bold text-slate-400">AY 2026</span>
          </div>
        </div>
      </div>

      {/* Reference Image Trust Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs text-center space-y-0.5">
          <p className="text-xl font-black text-[#1f6f78]">700+</p>
          <p className="text-xs font-bold text-[#118a7e]">Medical Institutions</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs text-center space-y-0.5">
          <p className="text-xl font-black text-[#1f6f78]">150,000+</p>
          <p className="text-xs font-bold text-[#118a7e]">Active Aspirants</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs text-center space-y-0.5">
          <p className="text-xl font-black text-[#1f6f78]">100%</p>
          <p className="text-xs font-bold text-[#118a7e]">NMC Authorized</p>
        </div>
      </div>

      {/* 2.5. Dedicated Premium Subscription Section */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 p-6 sm:p-8 shadow-xs">
        {subscriptionInfo?.isPremium && subscriptionInfo?.currentSubscription ? (
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#dcf5eb] text-[#3baea0] flex items-center justify-center font-bold shadow-2xs border border-[#93e4c1]">
                  <Crown className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-[#1f6f78]">
                      {subscriptionInfo.currentSubscription.plan?.name || "Premium Plan"}
                    </h3>
                    <span className="px-3 py-0.5 rounded-full bg-[#dcf5eb] text-[#118a7e] border border-[#93e4c1] text-[10px] font-bold uppercase tracking-wider">
                      Active ({subscriptionInfo.daysRemaining} Days Left)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Entitlement valid until{" "}
                    <span className="font-bold text-[#1f6f78]">
                      {new Date(subscriptionInfo.currentSubscription.expiryDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#118a7e] pt-1 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#3baea0]" />
                  <span>Personalized Recommendations Unlocked</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#3baea0]" />
                  <span>State Cut-off & Quota Matrix</span>
                </div>
                {subscriptionInfo.currentSubscription.payment?.transactionId && (
                  <div className="font-mono text-[11px] text-slate-400">
                    Txn: {subscriptionInfo.currentSubscription.payment.transactionId}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/student/counselling-results"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>View Results</span>
              </Link>
              <Link
                href="/student/premium-plans"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f4fbf9] hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/60 text-xs font-bold transition cursor-pointer"
              >
                <span>Manage Plan</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] text-[#3baea0] flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6 text-amber-500" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-black text-[#1f6f78]">
                    Premium Counselling Advisory Suite
                  </h3>
                  <span className="px-3 py-0.5 rounded-full bg-[#f4fbf9] text-[#118a7e] border border-[#93e4c1]/60 text-[10px] font-bold uppercase tracking-wide">
                    Free Tier
                  </span>
                </div>
                <p className="text-xs text-slate-500 max-w-xl font-medium leading-relaxed">
                  Unlock personalized medical college recommendations, priority admissions officer notes, state quota analysis, and seat matrix forecasts.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/student/premium-plans"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-300" />
                <span>Explore Premium Plans</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* 3. Counselling Milestones Stepper */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 shadow-xs p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-black text-[#1f6f78] uppercase tracking-wider">
              Counselling Milestones Timeline
            </h2>
            <p className="text-xs text-slate-500 font-medium">Official Directorate 2026 Admissions Schedule</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#dcf5eb] text-[#118a7e] border border-[#93e4c1] text-xs font-bold">
            Round 1 Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Step 1 */}
          <div className="p-4 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] space-y-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#3baea0]" />
              <span className="text-xs font-bold text-[#1f6f78]">1. Registration</span>
            </div>
            <p className="text-[11px] text-[#118a7e] font-medium">Account created & email verified</p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-2xl bg-[#edf9f5] border border-[#93e4c1]/60 space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#3baea0] animate-pulse" />
              <span className="text-xs font-bold text-[#1f6f78]">2. Choice Filling</span>
            </div>
            <p className="text-[11px] text-[#118a7e] font-medium">Lock preferences before deadline</p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/40 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#3baea0]" />
              <span className="text-xs font-bold text-slate-600">3. Mock Allotment</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Simulated seat allocation preview</p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/40 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-300" />
              <span className="text-xs font-bold text-slate-500">4. Seat Confirmation</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Document reporting & fee payment</p>
          </div>
        </div>
      </div>

      {/* 3b. 1-on-1 Expert Admissions Counselling Banner */}
      <div className="rounded-[32px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] text-[#1f6f78] p-6 sm:p-7 shadow-sm border border-[#93e4c1]/60 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white text-[#118a7e] text-[11px] font-bold border border-[#93e4c1] shadow-2xs">
            <Headphones className="w-3.5 h-3.5 text-[#3baea0]" />
            <span>Senior Directorate Advisory Available</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-[#1f6f78] tracking-tight">
            Need Expert Help with Choice Filling & Seat Matrix?
          </h3>
          <p className="text-xs text-[#118a7e] font-medium leading-relaxed">
            Schedule a personalized 1-on-1 counselling session via Phone, Video Call, or In-Person. Review previous cutoffs, category reservation benefits, and fee structures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/student/counselling"
            className="px-5 py-2.5 rounded-full bg-white hover:bg-[#dcf5eb] text-xs font-bold text-[#1f6f78] border border-[#93e4c1]/60 transition shadow-2xs"
          >
            My Sessions
          </Link>
          <Link
            href="/student/counselling/new"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Book Consultation</span>
          </Link>
        </div>
      </div>

      {/* 4. Academic Catalog & Entity Hub (Admin Card Style) */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#1f6f78]">Academic Catalog & Counselling Hub</h2>
            <p className="text-xs text-[#118a7e] font-medium">
              Browse approved medical colleges, academic courses, and expert counselling sessions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* COURSES CARD */}
          <div className="bg-white rounded-3xl overflow-hidden border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group">
            <div className="relative h-36 overflow-hidden">
              <img
                src="/images/stethoscope_desk.jpg"
                alt="Medical Degree Programs"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#3baea0] text-white">
                  {catalogStats.totalCourses} Programs
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-base font-black text-[#1f6f78]">Academic Courses</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                MBBS, BDS, MD, MS degree programs, syllabus durations & eligibility criteria.
              </p>
            </div>
            <div className="px-6 pb-6 pt-0 border-t border-slate-100 flex items-center gap-2">
              <Link
                href="/student/applications/new"
                className="flex-1 py-2.5 px-4 bg-[#3baea0] hover:bg-[#118a7e] text-white rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Choice</span>
              </Link>
              <Link
                href="/colleges"
                className="py-2.5 px-4 bg-[#f4fbf9] hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/50 rounded-full text-xs font-bold transition"
              >
                Explore &rarr;
              </Link>
            </div>
          </div>

          {/* MEDICAL COLLEGES CARD */}
          <div className="bg-white rounded-3xl overflow-hidden border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group">
            <div className="relative h-36 overflow-hidden">
              <img
                src="/images/medical_campus_1.jpg"
                alt="Medical Colleges and Universities"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#3baea0] text-white">
                  {catalogStats.totalColleges} Institutions
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-base font-black text-[#1f6f78]">Medical Colleges</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Centralized institute roster, AIIMS, GMCs, seat intake quotas & fee structures.
              </p>
            </div>
            <div className="px-6 pb-6 pt-0 border-t border-slate-100 flex items-center gap-2">
              <Link
                href="/colleges"
                className="flex-1 py-2.5 px-4 bg-[#3baea0] hover:bg-[#118a7e] text-white rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Seat Matrix</span>
              </Link>
              <Link
                href="/colleges"
                className="py-2.5 px-4 bg-[#f4fbf9] hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/50 rounded-full text-xs font-bold transition"
              >
                Browse &rarr;
              </Link>
            </div>
          </div>

          {/* COUNSELLING ADVISORY CARD */}
          <div className="bg-white rounded-3xl overflow-hidden border border-[#93e4c1]/40 shadow-xs card-hover flex flex-col justify-between group">
            <div className="relative h-36 overflow-hidden">
              <img
                src="/images/counselling_meeting.jpg"
                alt="Medical Admissions Mentorship"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#16A34A] text-white">
                  Live Advisory
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-base font-black text-[#1f6f78]">Counselling Advisory</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Expert 1-on-1 mentorship for NEET choice preference ordering & cutoff strategy.
              </p>
            </div>
            <div className="px-6 pb-6 pt-0 border-t border-slate-100 flex items-center gap-2">
              <Link
                href="/student/counselling"
                className="flex-1 py-2.5 px-4 bg-[#3baea0] hover:bg-[#118a7e] text-white rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>My Cases</span>
              </Link>
              <Link
                href="/student/counselling/new"
                className="py-2.5 px-4 bg-[#f4fbf9] hover:bg-[#dcf5eb] text-[#1f6f78] border border-[#93e4c1]/50 rounded-full text-xs font-bold transition"
              >
                Book &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* 4b. Senior Medical Counselling Officers Team */}
        <div className="space-y-3 pt-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-[#1f6f78]">Senior Directorate Counselling Officers</h3>
              <p className="text-xs text-[#118a7e]">Certified NEET-UG Allotment Mentors assigned to your candidate profile</p>
            </div>
            <Link href="/student/counselling/new" className="text-xs font-bold text-[#3baea0] hover:underline">
              Request Appointment &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs flex items-center gap-3.5">
              <img
                src="/images/doctor_counsellor_1.jpg"
                alt="Dr. Ananya Sharma"
                className="w-13 h-13 rounded-2xl object-cover border border-[#93e4c1]"
              />
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#1f6f78] truncate">Dr. Ananya Sharma</h4>
                <p className="text-[11px] text-[#3baea0] font-bold">Choice Strategy Lead</p>
                <p className="text-[10px] text-slate-400">12+ Yrs Experience</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs flex items-center gap-3.5">
              <img
                src="/images/doctor_counsellor_2.jpg"
                alt="Dr. Rajesh Iyer"
                className="w-13 h-13 rounded-2xl object-cover border border-[#93e4c1]"
              />
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#1f6f78] truncate">Dr. Rajesh Iyer</h4>
                <p className="text-[11px] text-[#3baea0] font-bold">All-India Quota Specialist</p>
                <p className="text-[10px] text-slate-400">10+ Yrs Experience</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#93e4c1]/40 shadow-xs flex items-center gap-3.5">
              <img
                src="/images/doctor_counsellor_3.jpg"
                alt="Dr. Priya Nair"
                className="w-13 h-13 rounded-2xl object-cover border border-[#93e4c1]"
              />
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#1f6f78] truncate">Dr. Priya Nair</h4>
                <p className="text-[11px] text-[#3baea0] font-bold">Document Authentication</p>
                <p className="text-[10px] text-slate-400">15+ Yrs Experience</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Recent Applications Table with Search & Filter */}
      <div className="bg-white rounded-3xl border border-[#93e4c1]/40 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-black text-[#1f6f78]">Recent Choice Filings</h2>
            <p className="text-xs text-[#118a7e] font-medium">
              Track seat preference standing and official review status
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search college / course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3.5 py-2 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-full text-xs text-slate-800 focus:bg-white focus:border-[#3baea0] outline-none font-medium transition"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-[#f4fbf9] border border-[#93e4c1]/50 rounded-full text-xs text-[#1f6f78] font-bold focus:border-[#3baea0] outline-none transition"
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="allotted">Allotted</option>
            </select>

            <Link
              href="/student/applications"
              className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline px-2 py-1"
            >
              See All ({applications.length})
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400 font-semibold">
            Loading candidate dossier...
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1f6f78]">No Choice Filings Found</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto font-medium">
                {searchQuery || statusFilter !== "all"
                  ? "No choices match your search or filter."
                  : "Submit your preferred medical colleges and courses for Round 1 seat allocation."}
              </p>
            </div>
            <div>
              <Link
                href="/student/applications/new"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3baea0] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 hover:bg-[#118a7e] transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit First Choice</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#edf9f5] border-b border-[#93e4c1]/40 text-[#1f6f78] uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3.5 px-6">Application No</th>
                  <th className="py-3.5 px-4">Medical College</th>
                  <th className="py-3.5 px-4">University Board</th>
                  <th className="py-3.5 px-4">Degree / Course</th>
                  <th className="py-3.5 px-4">Allotment Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredApplications.slice(0, 5).map((app) => (
                  <tr key={app._id} className="hover:bg-[#f4fbf9] transition">
                    <td className="py-3.5 px-6 font-mono font-bold text-[#1f6f78]">
                      {app.applicationNo || "APP-PENDING"}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {app.college?.name || "Medical College"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {app.university?.name || "Affiliated Board"}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {app.degree?.name || "MBBS"}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        href={`/student/applications/${app._id}`}
                        className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline"
                      >
                        View Dossier &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 6. About & Contact Directorate Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* About Directorate Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#93e4c1]/40 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] flex items-center justify-center text-[#3baea0]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#1f6f78]">About the Admissions Directorate</h3>
                  <p className="text-[11px] text-[#118a7e] font-semibold">Statutory MCC & NMC Framework</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#f4fbf9] text-[#118a7e] border border-[#93e4c1]/60 uppercase">
                AY 2026&ndash;27
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              The Directorate ensures algorithmically transparent medical seat allotment across 15% All India Quota, 85% State Domicile seats, and 100% Central University rosters with strict adherence to category reservations and verification norms.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
                <span className="text-[11px] font-bold text-[#1f6f78] block">AIQ 15% Quota</span>
                <span className="text-[10px] text-slate-500">Government MBBS Colleges nationwide</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50">
                <span className="text-[11px] font-bold text-[#1f6f78] block">State 85% Quota</span>
                <span className="text-[10px] text-slate-500">State Domicile verification lists</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Full policy & quota guidelines</span>
            <Link
              href="/about"
              className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline inline-flex items-center gap-1"
            >
              <span>Explore Policy Dossier</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Contact Helpdesk Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#93e4c1]/40 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#dcf5eb] border border-[#93e4c1] flex items-center justify-center text-[#3baea0]">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#1f6f78]">Candidate Liaison & Grievance Desk</h3>
                  <p className="text-[11px] text-[#118a7e] font-semibold">Technical Support Cell</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-[#dcf5eb] text-[#118a7e] border border-[#93e4c1]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3baea0] animate-pulse" />
                <span>Desk Active</span>
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Encountering difficulties with choice locking, document verification, or college reporting? Contact our counselling officers directly or submit an official inquiry ticket.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50 space-y-0.5">
                <span className="text-[10px] font-bold text-[#118a7e] uppercase flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#3baea0]" />
                  <span>Toll-Free Helpline</span>
                </span>
                <span className="text-xs font-black text-[#1f6f78] block">+91 1800-11-MBBS</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#f4fbf9] border border-[#93e4c1]/50 space-y-0.5">
                <span className="text-[10px] font-bold text-[#118a7e] uppercase flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#3baea0]" />
                  <span>Support Email</span>
                </span>
                <span className="text-xs font-bold text-[#1f6f78] block truncate">counselling@medcounsel.org</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">24/7 Grievance Ticket System</span>
            <Link
              href="/contact"
              className="text-xs font-bold text-[#3baea0] hover:text-[#118a7e] hover:underline inline-flex items-center gap-1"
            >
              <span>Submit Ticket &rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
