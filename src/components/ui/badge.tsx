import React from "react";
import { cn } from "@/lib/cn";

type Variant = "default" | "secondary";

export function Badge({ className, variant = "default", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  const base = "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold";
  const variants: Record<Variant, string> = {
    default: "bg-neutral-900 text-white",
    secondary: "bg-neutral-100 text-neutral-800"
  };
  return <span className={cn(base, variants[variant], className)} {...props} />;
}
