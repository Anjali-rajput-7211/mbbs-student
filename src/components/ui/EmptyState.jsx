import React from "react";
import Link from "next/link";
import { FolderSearch, Plus } from "lucide-react";

export default function EmptyState({
  title = "No Records Found",
  message = "There are no entries to display right now.",
  actionText,
  actionHref,
  icon: Icon = FolderSearch,
}) {
  return (
    <div className="bg-white rounded-3xl border border-[#DCE4F0] p-10 text-center space-y-4 max-w-lg mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-[#5B5CE2]/10 text-[#5B5CE2] flex items-center justify-center mx-auto">
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <h3 className="text-base font-bold text-[#111A33]">{title}</h3>
        <p className="text-xs text-[#8491A7] mt-1 max-w-sm mx-auto leading-relaxed">{message}</p>
      </div>
      {actionText && actionHref && (
        <div className="pt-2">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B5CE2] text-white text-xs font-bold shadow-md shadow-[#5B5CE2]/20 hover:bg-[#4a4bc9] transition"
          >
            <Plus className="w-4 h-4" />
            <span>{actionText}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
