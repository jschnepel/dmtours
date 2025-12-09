import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getApproved, useTourStore } from "@/state/tour-store";

type Props = {
  onSubmitClick: () => void;
  onViewMap: (id?: string) => void;
};

export default function Home({ onSubmitClick, onViewMap }: Props) {
  const { currentWeek, previousWeeks } = useTourStore();
  const approved = getApproved(currentWeek.submissions);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-6xl p-6 space-y-8">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Badge className="bg-black">This Week&apos;s Tour</Badge>
              <span className="text-sm text-neutral-600">{currentWeek.dateLabel}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mt-1">Weekly Broker Tour</h1>
            <p className="text-sm text-neutral-600 mt-1">Approved homes for this week. New listings can be submitted below.</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={onSubmitClick} className="text-base px-5">
              Submit a listing
            </Button>
            <Button variant="outline" onClick={() => onViewMap()} className="text-base px-5">
              View map
            </Button>
          </div>
        </header>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Approved listings</h2>
            <div className="text-sm text-neutral-500">{approved.length} homes</div>
          </div>
          {approved.length === 0 && (
            <div className="rounded-xl border border-dashed p-6 text-center text-neutral-600 bg-white">
              No approvals yet. Submit a listing to get on this week&apos;s tour.
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approved.map((L) => (
              <article key={L.id} className="rounded-2xl border bg-white overflow-hidden flex flex-col">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={L.photoUrl} alt={L.address} className="w-full h-40 object-cover" />
                  <Badge className="absolute top-3 left-3 bg-black">#{L.slot}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute bottom-3 right-3 bg-white/90 backdrop-blur"
                    onClick={() => onViewMap(L.id)}
                  >
                    View on map
                  </Button>
                </div>
                <div className="p-3 space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{formatPrice(L.price)}</div>
                    <div className="text-xs text-neutral-500">{L.subdivision}</div>
                  </div>
                  <div className="text-base font-semibold leading-snug">{L.address}</div>
                  <div className="text-sm text-neutral-600">
                    {L.beds} bd • {L.baths} ba • {L.sqft.toLocaleString()} sf
                  </div>
                  <Separator className="my-2" />
                  <div className="text-sm text-neutral-700">
                    Agent: {L.agent.name} · {L.agent.brokerage}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Previous weeks</h2>
            <div className="text-sm text-neutral-500">{previousWeeks.length} archived</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {previousWeeks.map((week) => {
              const approvedWeek = getApproved(week.submissions);
              return (
                <div key={week.id} className="rounded-xl border bg-white p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Published</Badge>
                    <div className="text-sm text-neutral-600">{week.dateLabel}</div>
                  </div>
                  <div className="font-semibold">{approvedWeek.length} listings</div>
                  <div className="text-sm text-neutral-600 line-clamp-2">
                    {approvedWeek.slice(0, 3).map((l) => l.address).join(" • ")}
                    {approvedWeek.length > 3 ? " …" : ""}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-4 flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">Want your listing on the tour?</div>
            <div className="text-sm text-neutral-600">Submit by Saturday 11:59pm to be considered for next week.</div>
          </div>
          <Button onClick={onSubmitClick} className="text-base px-5">
            Submit a listing
          </Button>
        </section>
      </div>
    </div>
  );
}

function formatPrice(n: number) {
  return "$" + n.toLocaleString();
}
