import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  PlayCircle,
  Calendar,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

export default function StatusBadge({ status, size = "sm" }) {
  const norm = String(status || "pending").toLowerCase().trim();

  // Size configurations
  const sizeClasses =
    size === "xs"
      ? "text-[11px] px-2 py-0.5 gap-1"
      : size === "md"
      ? "text-xs px-3 py-1.5 gap-1.5"
      : "text-xs px-2.5 py-1 gap-1.5";

  // 1. Success / Completed / Allotted
  if (
    norm === "allotted" ||
    norm === "approved" ||
    norm === "verified" ||
    norm === "completed" ||
    norm === "active" ||
    norm === "paid"
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs ${sizeClasses}`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span className="capitalize">{norm}</span>
      </span>
    );
  }

  // 2. Active Scheduled / Upcoming
  if (norm === "scheduled" || norm === "submitted" || norm === "assigned") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs ${sizeClasses}`}
      >
        <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span className="capitalize">{norm}</span>
      </span>
    );
  }

  // 3. In Progress / Under Review
  if (
    norm === "in-progress" ||
    norm === "in_progress" ||
    norm === "under_review" ||
    norm === "under-review"
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs ${sizeClasses}`}
      >
        <PlayCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        <span className="capitalize">{norm.replace(/[-_]/g, " ")}</span>
      </span>
    );
  }

  // 4. Rescheduled
  if (norm === "rescheduled") {
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold bg-purple-50 text-purple-700 border border-purple-200/80 shadow-2xs ${sizeClasses}`}
      >
        <RotateCcw className="w-3.5 h-3.5 text-purple-600 shrink-0" />
        <span className="capitalize">Rescheduled</span>
      </span>
    );
  }

  // 5. Danger / Rejected / Cancelled / Overdue / Expired
  if (
    norm === "rejected" ||
    norm === "cancelled" ||
    norm === "canceled" ||
    norm === "overdue" ||
    norm === "inactive" ||
    norm === "expired"
  ) {
    return (
      <span
        className={`inline-flex items-center rounded-full font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs ${sizeClasses}`}
      >
        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
        <span className="capitalize">{norm}</span>
      </span>
    );
  }

  // 6. Default / Pending / Review
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs ${sizeClasses}`}
    >
      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
      <span className="capitalize">{norm || "Pending"}</span>
    </span>
  );
}
