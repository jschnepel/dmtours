import React, { createContext, useContext, useMemo, useState } from "react";
import { mockCoordsNearCenter, nextWeekLabel, seedCurrentWeek, seedPreviousWeeks, Submission, TourWeek } from "@/data/seed";
import { v4 as uuid } from "uuid";

type SubmitPayload = Omit<Submission, "id" | "status" | "slot" | "submittedAt" | "coords"> & { coords?: Submission["coords"] };

type TourStoreState = {
  currentWeek: TourWeek;
  previousWeeks: TourWeek[];
  approveSubmission: (id: string) => void;
  rejectSubmission: (id: string) => void;
  submitListing: (payload: SubmitPayload) => Submission;
  reorderApproved: (from: number, to: number) => void;
  setApprovedOrder: (ids: string[]) => void;
  publishWeek: () => void;
  setMapFocus: (id: string | null) => void;
  mapFocusId: string | null;
};

const TourStoreContext = createContext<TourStoreState | null>(null);

export function TourStoreProvider({ children }: { children: React.ReactNode }) {
  const [currentWeek, setCurrentWeek] = useState<TourWeek>(seedCurrentWeek);
  const [previousWeeks, setPreviousWeeks] = useState<TourWeek[]>(seedPreviousWeeks);
  const [mapFocusId, setMapFocus] = useState<string | null>(null);

  const approveSubmission = (id: string) => {
    setCurrentWeek((prev) => {
      const approved = prev.submissions.filter((s) => s.status === "approved");
      const nextSlot = approved.length > 0 ? Math.max(...approved.map((s) => s.slot || 0)) + 1 : 1;
      return {
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === id ? { ...s, status: "approved", slot: s.slot ?? nextSlot } : s
        ),
      };
    });
  };

  const rejectSubmission = (id: string) => {
    setCurrentWeek((prev) => ({
      ...prev,
      submissions: prev.submissions.filter((s) => s.id !== id),
    }));
  };

  const submitListing = (payload: SubmitPayload) => {
    const entry: Submission = {
      ...payload,
      coords: payload.coords ?? mockCoordsNearCenter(),
      id: uuid(),
      status: "pending",
      submittedAt: new Date().toISOString(),
    };
    setCurrentWeek((prev) => ({
      ...prev,
      submissions: [entry, ...prev.submissions],
    }));
    return entry;
  };

  const reorderApproved = (from: number, to: number) => {
    setCurrentWeek((prev) => {
      const approved = prev.submissions.filter((s) => s.status === "approved").sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
      if (to < 0 || to >= approved.length) return prev;
      const swapped = [...approved];
      const temp = swapped[from];
      swapped[from] = swapped[to];
      swapped[to] = temp;
      const slots: Record<string, number> = {};
      swapped.forEach((s, i) => (slots[s.id] = i + 1));
      return {
        ...prev,
        submissions: prev.submissions.map((s) => (s.status === "approved" ? { ...s, slot: slots[s.id] } : s)),
      };
    });
  };

  const setApprovedOrder = (ids: string[]) => {
    setCurrentWeek((prev) => {
      const slots: Record<string, number> = {};
      ids.forEach((id, i) => (slots[id] = i + 1));
      return {
        ...prev,
        submissions: prev.submissions.map((s) => (s.status === "approved" ? { ...s, slot: slots[s.id] ?? s.slot } : s)),
      };
    });
  };

  const publishWeek = () => {
    setCurrentWeek((prevCurrent) => {
      setPreviousWeeks((prev) => [...prev, { ...prevCurrent, published: true }]);
      return {
        id: uuid(),
        label: "This Week",
        dateLabel: nextWeekLabel(prevCurrent.dateLabel),
        published: false,
        submissions: [],
      };
    });
  };

  const value = useMemo(
    () => ({
      currentWeek,
      previousWeeks,
      approveSubmission,
      rejectSubmission,
      submitListing,
      reorderApproved,
      setApprovedOrder,
      publishWeek,
      mapFocusId,
      setMapFocus,
    }),
    [currentWeek, previousWeeks, mapFocusId]
  );

  return <TourStoreContext.Provider value={value}>{children}</TourStoreContext.Provider>;
}

export function useTourStore() {
  const ctx = useContext(TourStoreContext);
  if (!ctx) throw new Error("useTourStore must be used within TourStoreProvider");
  return ctx;
}

export function getApproved(submissions: Submission[]) {
  return submissions.filter((s) => s.status === "approved").sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
}

export function getPending(submissions: Submission[]) {
  return submissions.filter((s) => s.status === "pending");
}
