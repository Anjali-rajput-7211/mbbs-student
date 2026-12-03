import React from "react";
import Link from "next/link";
import { FolderSearch, Plus } from "lucide-react";
import Button from "./Button";

export default function EmptyState({
  title = "No Records Found",
  message = "There are no entries to display right now.",
  actionText,
  actionHref,
  onAction,
  icon: Icon = FolderSearch,
  className = "",
}) {
  return (
    <div
      className={`bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 text-center space-y-4 max-w-lg mx-auto shadow-xs ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#5B5CE2] flex items-center justify-center mx-auto shadow-2xs">
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <h3 className="text-base sm:text-lg font-bold text-[#172033]">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
          {message}
        </p>
      </div>
      {(actionText && (actionHref || onAction)) && (
        <div className="pt-2">
          {actionHref ? (
            <Link href={actionHref}>
              <Button variant="primary" size="sm" icon={Plus}>
                {actionText}
              </Button>
            </Link>
          ) : (
            <Button variant="primary" size="sm" icon={Plus} onClick={onAction}>
              {actionText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
