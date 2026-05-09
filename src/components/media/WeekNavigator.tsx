"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { addDays, weekLabel } from "@/lib/utils/date";

export function WeekNavigator({ week, onChange }: { week: string; onChange: (week: string) => void }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto">
      <button
        type="button"
        title="Previous week"
        onClick={() => onChange(addDays(week, -7))}
        className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white light:border-black/10 light:text-ink"
      >
        <ChevronLeft size={18} />
      </button>
      <span className="rounded-md bg-accent px-3 py-2 text-sm font-black text-ink">{weekLabel(week)}</span>
      <button
        type="button"
        title="Next week"
        onClick={() => onChange(addDays(week, 7))}
        className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white light:border-black/10 light:text-ink"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
