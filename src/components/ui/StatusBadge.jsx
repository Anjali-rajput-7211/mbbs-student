import React from "react";
import { CheckCircle2, Clock, AlertCircle, XCircle } from "lucide-react";

export default function StatusBadge({ status }) {
  const norm = String(status || "pending").toLowerCase();

  if (norm === "allotted" || norm === "approved" || norm === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span className="capitalize">{norm}</span>
      </span>
    );
  }

  if (norm === "submitted") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
        <Clock className="w-3.5 h-3.5 text-blue-600" />
        <span className="capitalize">Submitted</span>
      </span>
    );
  }

  if (norm === "rejected" || norm === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3.5 h-3.5 text-rose-600" />
        <span className="capitalize">{norm}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
      <span className="capitalize">{norm || "Pending"}</span>
    </span>
  );
}
