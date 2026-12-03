import React from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";

export default function PageHeader({
  title,
  subtitle,
  badge = null,
  breadcrumbs = [],
  backUrl = null,
  backLabel = "Back",
  actions = null,
  className = "",
}) {
  return (
    <div className={`space-y-3 pb-6 border-b border-slate-200/80 mb-6 ${className}`}>
      {/* Breadcrumbs or Back Link */}
      {(breadcrumbs.length > 0 || backUrl) && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {backUrl && (
            <Link
              href={backUrl}
              className="inline-flex items-center gap-1 font-semibold text-[#5B5CE2] hover:text-[#4E4FD1] mr-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel}</span>
            </Link>
          )}

          {breadcrumbs.map((bc, idx) => (
            <React.Fragment key={bc.label || idx}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
              {bc.href ? (
                <Link
                  href={bc.href}
                  className="hover:text-slate-800 transition"
                >
                  {bc.label}
                </Link>
              ) : (
                <span className="font-semibold text-slate-700">{bc.label}</span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Main Title Row & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-[#172033] tracking-tight">
              {title}
            </h1>
            {badge && <div>{badge}</div>}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
