"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertCircle, ArrowRight, FileText } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function CounsellingResultsIndexContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRequestId = searchParams?.get("requestId");

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);

  const getAuthHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("student_token")
        : null;
    return token ? { headers: { Authorization: `Bearer ${token}` } } : { headers: {} };
  };

  useEffect(() => {
    if (queryRequestId) {
      router.replace(`/student/counselling-results/${queryRequestId}`);
      return;
    }

    const checkLatest = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${API}/api/counselling-requests/my-requests`,
          getAuthHeaders()
        );
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const latest = res.data.data[0];
          router.replace(`/student/counselling-results/${latest._id}`);
        } else {
          setRequests([]);
          setLoading(false);
        }
      } catch (err) {
        console.error("Fetch requests error:", err);
        setLoading(false);
      }
    };

    checkLatest();
  }, [queryRequestId, router]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Locating your counselling dossier...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-12 bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-5 shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
        <FileText className="w-7 h-7" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900">No Counselling Requests Found</h2>
        <p className="text-xs text-slate-500">
          You haven&apos;t submitted a counselling consultation request yet. Submit a request to receive personalized college recommendations.
        </p>
      </div>
      <Link
        href="/student/counselling"
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-2"
      >
        <span>Submit Counselling Request</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default function CounsellingResultsIndexPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400 text-xs">Loading results index...</div>}>
      <CounsellingResultsIndexContent />
    </Suspense>
  );
}
