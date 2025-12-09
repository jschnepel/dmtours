import React, { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getApproved, useTourStore } from "@/state/tour-store";

// Custom home marker icon
const homeIcon = L.icon({
  iconUrl: "/home-marker.svg",
  iconSize: [40, 48],
  iconAnchor: [20, 48],
  popupAnchor: [0, -48],
});

export default function DMMap() {
  const { currentWeek, mapFocusId } = useTourStore();
  const approved = getApproved(currentWeek.submissions);

  const positions = approved.map((l) => [l.coords.lat, l.coords.lng] as [number, number]);
  const center: [number, number] = useMemo(() => {
    if (positions.length === 0) return [33.846, -111.928];
    const avgLat = positions.reduce((sum, p) => sum + p[0], 0) / positions.length;
    const avgLng = positions.reduce((sum, p) => sum + p[1], 0) / positions.length;
    return [avgLat, avgLng];
  }, [positions]);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl p-6 space-y-4">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Tour Map</h1>
            <div className="text-sm text-neutral-600">{currentWeek.dateLabel}</div>
            <p className="text-xs text-neutral-500 mt-1">
              Markers point to each approved listing. Use the Google Maps link in each popup for turn-by-turn routing.
            </p>
          </div>
        </header>

        <div className="rounded-2xl overflow-hidden border">
          <MapContainer center={center} zoom={13} style={{ height: "550px", width: "100%" }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds
              positions={positions}
              focusId={mapFocusId}
              focusPosition={mapFocusId ? approved.find((a) => a.id === mapFocusId)?.coords : undefined}
            />
            {approved.map((listing) => (
              <Marker key={listing.id} position={[listing.coords.lat, listing.coords.lng]} icon={homeIcon}>
                <Popup>
                  <div className="space-y-1">
                    <div className="text-sm font-semibold">#{listing.slot} — {listing.address}</div>
                    <div className="text-xs text-neutral-600">{listing.beds} bd • {listing.baths} ba • {listing.sqft.toLocaleString()} sf</div>
                    <div className="text-xs text-neutral-600">Agent: {listing.agent.name}</div>
                    <a
                      className="text-xs text-blue-600 underline"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(listing.address)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="grid md:grid-cols-3 gap-4 text-sm">
          {approved.map((L) => (
            <div key={L.id} className="rounded-xl border p-3 bg-white">
              <div className="text-xs text-neutral-500">Slot #{L.slot}</div>
              <div className="font-semibold">{L.address}</div>
              <div className="text-neutral-600">Agent: {L.agent.name}</div>
            </div>
          ))}
          {approved.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed bg-neutral-50 p-6 text-center text-neutral-600">
              No approved listings yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FitBounds({
  positions,
  focusId,
  focusPosition,
}: {
  positions: [number, number][];
  focusId: string | null;
  focusPosition?: { lat: number; lng: number };
}) {
  const map = useMap();
  const hasFit = useRef(false);

  useEffect(() => {
    if (positions.length === 0) return;
    const bounds = L.latLngBounds(positions);
    if (!hasFit.current) {
      map.fitBounds(bounds.pad(0.2));
      hasFit.current = true;
    } else if (focusId && focusPosition) {
      map.setView([focusPosition.lat, focusPosition.lng], 14, { animate: true });
    }
  }, [positions, map, focusId, focusPosition]);

  return null;
}
