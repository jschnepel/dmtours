import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { QRCodeSVG } from "qrcode.react";
import { getApproved, useTourStore } from "@/state/tour-store";

const TOUR = {
  title: "Desert Mountain Property Tour",
  meet: "Desert Mountain Clubhouse, 37700 N Desert Mountain Pkwy, Scottsdale, AZ",
  notes: "Please arrive 10 minutes early. Bring MLS flyers if desired.",
};

function formatPrice(n: number) {
  return "$" + n.toLocaleString();
}

export default function ListingSheet() {
  const { currentWeek } = useTourStore();
  const listings = useMemo(() => getApproved(currentWeek.submissions), [currentWeek.submissions]);
  const dateLabel = currentWeek.dateLabel;

  const fallbackDirections = (addr: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;

  return (
    <div className="w-full min-h-screen bg-white text-neutral-900">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{TOUR.title}</h1>
            <div className="mt-1 text-sm text-neutral-700">{dateLabel}</div>
            <div className="mt-1 text-sm text-neutral-700">Meet: {TOUR.meet}</div>
            <div className="mt-2 text-xs text-neutral-500">{TOUR.notes}</div>
          </div>
          <div className="text-right">
            <Badge className="bg-black text-white text-sm">This week</Badge>
            <div className="mt-2 text-xs text-neutral-500">Generated {new Date().toLocaleString()}</div>
            <Button className="mt-3 hidden print:hidden">Download PDF</Button>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12">
            <div className="rounded-xl border p-3 bg-neutral-50 text-sm">
              <span className="font-medium">Legend:</span> # = stop number. Scan the QR for turn-by-turn directions to each property.
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {listings.map((L) => (
            <div key={L.id} className="rounded-2xl border overflow-hidden bg-white flex flex-col h-full">
              <div className="aspect-[4/3] bg-neutral-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={L.photoUrl} alt={L.address} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 flex flex-col gap-2 flex-1">
                <div className="flex items-center justify-between">
                  <Badge className="bg-black text-white">#{L.slot}</Badge>
                  <div className="text-lg font-semibold">{formatPrice(L.price)}</div>
                </div>
                <div className="text-base font-semibold leading-snug">{L.address}</div>
                <div className="text-sm text-neutral-600">{L.subdivision || ""}</div>
                <div className="text-sm mt-1">
                  {L.beds} bd • {L.baths} ba • {L.sqft.toLocaleString()} sf
                </div>

                <div className="mt-2 text-sm space-y-0.5">
                  <div className="font-medium">Agent: {L.agent.name}</div>
                  <div className="text-neutral-700">Brokerage: {L.agent.brokerage}</div>
                  <div className="text-neutral-700">Phone: {L.agent.phone}</div>
                  <div className="text-neutral-700">Email: {L.agent.email}</div>
                </div>

                <div className="mt-auto pt-2 flex items-center justify-between">
                  <div className="text-xs text-neutral-600">Scan for directions</div>
                  <div className="bg-white p-1.5 rounded-md border">
                    <QRCodeSVG value={fallbackDirections(L.address)} size={112} includeMargin={false} />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {listings.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed bg-neutral-50 p-6 text-center text-neutral-600">
              No approved listings yet for this week.
            </div>
          )}
        </div>

        <Separator className="my-6" />
        <div className="text-[11px] text-neutral-500 leading-relaxed">
          Desert Mountain Property Tour. For tour use only. Information provided by listing agents and is deemed reliable but not guaranteed.
          Routes may require specific gates. For best results, follow QR directions. (c) {new Date().getFullYear()} Desert Mountain.
        </div>
      </div>
    </div>
  );
}
