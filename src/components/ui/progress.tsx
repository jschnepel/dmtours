import React from "react";
import { cn } from "@/lib/cn";

export function Progress({ value = 0, className }: { value?: number; className?: string }) {
  const percent = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("w-full h-3 rounded-full bg-neutral-200 overflow-hidden", className)}>
      <div
        className="h-full rounded-full bg-black transition-all"
        style={{ width: `${percent}%` }}
        aria-valuenow={percent}
        role="progressbar"
      />
    </div>
  );
}
