import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { QRCodeSVG } from "qrcode.react";

// ---- Sample data (replace with real data when wired) ----
const TOUR = {
  title: "Desert Mountain Property Tour",
  date: "Monday, Oct 6, 2025",
  time: "9:00 AM – 12:00 PM",
  meet: "Desert Mountain Clubhouse, 37700 N Desert Mountain Pkwy, Scottsdale, AZ",
  notes: "Please arrive 10 minutes early. Bring MLS flyers if desired.",
};

const LISTINGS = [
  {
    slot: 1,
    address: "10245 E High Point Dr, Scottsdale, AZ",
    subdivision: "Mountain Skyline",
    price: 2450000,
    beds: 4,
    baths: 3.5,
    sqft: 3780,
    agent: { name: "Ana Lopez", phone: "480-555-0111", email: "ana@example.com", brokerage: "DM Realty" },
    photoUrl: "https://picsum.photos/seed/dm1/800/600",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=33.8462,-111.9231",
  },
  {
    slot: 2,
    address: "9620 E Silver Ridge Dr, Scottsdale, AZ",
    subdivision: "Silverleaf",
    price: 3195000,
    beds: 5,
    baths: 4,
    sqft: 4210,
    agent: { name: "Bo Chen", phone: "480-555-0133", email: "bo@example.com", brokerage: "Prime Homes" },
    photoUrl: "https://picsum.photos/seed/dm2/800/600",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=33.8421,-111.9265",
  },
  {
    slot: 3,
    address: "11021 E Boulder Bend Rd, Scottsdale, AZ",
    subdivision: "Saguaro Forest",
    price: 2790000,
    beds: 4,
    baths: 4.5,
    sqft: 4020,
    agent: { name: "Kim Patel", phone: "480-555-0177", email: "kim@example.com", brokerage: "North View Realty" },
    photoUrl: "https://picsum.photos/seed/dm3/800/600",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=33.8501,-111.9302",
  },
];

// ---- Helpers ----
function formatPrice(n: number) {
  return "$" + n.toLocaleString();
}

// ---- Dev tests (non-blocking) ----
if (typeof window !== "undefined") {
  console.assert(Array.isArray(LISTINGS) && LISTINGS.length > 0, "LISTINGS should be a non-empty array");
  const slots = new Set<number>();
  LISTINGS.forEach((L) => {
    console.assert(typeof L.directionsUrl === "string" && /^https?:\/\//.test(L.directionsUrl), `Listing ${L.slot} has bad directionsUrl`);
    console.assert(!!L.agent?.email && L.agent.email.includes("@"), `Listing ${L.slot} missing agent email`);
    console.assert(typeof L.photoUrl === "string" && L.photoUrl.length > 0, `Listing ${L.slot} missing photoUrl`);
    console.assert(L.price > 0, `Listing ${L.slot} price must be > 0`);
    console.assert(!slots.has(L.slot), `Duplicate slot ${L.slot}`);
    slots.add(L.slot);
  });
}

// ---- Component ----
export default function ListingSheet() {
  return (
    <div className="w-full min-h-screen bg-white text-neutral-900">
      {/* Printable page frame (Letter size ratio) */}
      <div className="mx-auto max-w-5xl p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{TOUR.title}</h1>
            <div className="mt-1 text-sm text-neutral-700">
              {TOUR.date} • {TOUR.time}
            </div>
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

        {/* Legend */}
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12">
            <div className="rounded-xl border p-3 bg-neutral-50 text-sm">
              <span className="font-medium">Legend:</span> # = stop number. Scan the QR for turn-by-turn directions to each property.
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {LISTINGS.map((L) => (
            <div key={L.slot} className="rounded-2xl border overflow-hidden bg-white flex flex-col h-full">
              {/* Photo */}
              <div className="aspect-[4/3] bg-neutral-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={L.photoUrl} alt={L.address} className="w-full h-full object-cover" />
              </div>
              {/* Body */}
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

                {/* Agent info */}
                <div className="mt-2 text-sm space-y-0.5">
                  <div className="font-medium">Agent: {L.agent.name}</div>
                  <div className="text-neutral-700">Brokerage: {L.agent.brokerage}</div>
                  <div className="text-neutral-700">Phone: {L.agent.phone}</div>
                  <div className="text-neutral-700">Email: {L.agent.email}</div>
                </div>

                {/* Directions QR in info area */}
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <div className="text-xs text-neutral-600">Scan for directions</div>
                  <div className="bg-white p-1.5 rounded-md border">
                    <QRCodeSVG value={L.directionsUrl} size={112} includeMargin={false} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer / disclosure */}
        <Separator className="my-6" />
        <div className="text-[11px] text-neutral-500 leading-relaxed">
          Desert Mountain Property Tour. For tour use only. Information provided by listing agents and is deemed reliable but not guaranteed. Routes may require specific gates. For best results, follow QR directions. © {new Date().getFullYear()} Desert Mountain.
        </div>
      </div>
    </div>
  );
}
