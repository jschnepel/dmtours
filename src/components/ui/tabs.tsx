import React, { useState } from "react";
import { cn } from "@/lib/cn";

type TabsProps = {
  defaultValue: string;
  children: React.ReactNode;
};

type Context = { value: string; setValue: (v: string) => void };

const TabsContext = React.createContext<Context | null>(null);

export function Tabs({ defaultValue, children }: TabsProps) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext.Provider value={{ value, setValue }}>{children}</TabsContext.Provider>;
}

export function TabsList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex gap-2", className)} {...props} />;
}

export function TabsTrigger({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useTabs();
  const active = ctx.value === value;
  return (
    <button
      type="button"
      onClick={() => ctx.setValue(value)}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        active ? "bg-black text-white" : "bg-neutral-100 text-neutral-800"
      )}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useTabs();
  if (ctx.value !== value) return null;
  return <div className="mt-2">{children}</div>;
}

function useTabs() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs components must be used inside <Tabs>");
  return ctx;
}
