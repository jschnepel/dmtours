import React, { useMemo, useState } from "react";
import AgentIntakeForm from "./pages/AgentIntakeForm";
import DMMap from "./pages/DMMap";
import AdminWorkflowPrototype from "./pages/DMAdminWorkflow";
import ListingSheet from "./pages/ListingSheet";
import Home from "./pages/Home";
import { Button } from "./components/ui/button";
import { useTourStore } from "./state/tour-store";

type ViewKey = "home" | "intake" | "map" | "admin" | "sheet";

const VIEW_LABELS: Record<ViewKey, string> = {
  home: "This Week",
  intake: "Submit listing",
  map: "Tour map",
  admin: "Admin",
  sheet: "Listing sheet",
};

export default function App() {
  const [view, setView] = useState<ViewKey>("home");
  const { setMapFocus } = useTourStore();

  const Screen = useMemo(() => {
    switch (view) {
      case "home":
        return <Home onSubmitClick={() => setView("intake")} onViewMap={(id) => { setMapFocus(id ?? null); setView("map"); }} />;
      case "map":
        return <DMMap />;
      case "admin":
        return <AdminWorkflowPrototype />;
      case "sheet":
        return <ListingSheet />;
      case "intake":
      default:
        return <AgentIntakeForm />;
    }
  }, [view, setMapFocus]);

  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="border-b bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-black text-white grid place-items-center font-bold text-lg">DM</div>
            <div>
              <div className="text-lg font-semibold">DM Tours Prototype</div>
              <div className="text-sm text-neutral-500">Weekly tour flow (home → submit → approve → publish)</div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {(Object.keys(VIEW_LABELS) as ViewKey[]).map((key) => (
              <Button
                key={key}
                variant={view === key ? "default" : "outline"}
                size="sm"
                onClick={() => setView(key)}
              >
                {VIEW_LABELS[key]}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="py-6">{Screen}</div>
    </div>
  );
}
