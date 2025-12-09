import React, { useMemo, useState } from "react";

// Upgraded mock SVG map with: label collision avoidance, curved leader lines,
// optional route line, gates/entry markers, and a cleaner legend. No external libs.

const TOUR = {
  title: "Desert Mountain – Property Tour Map (Mock)",
  date: "Monday, Oct 6, 2025",
  time: "9:00 AM – 12:00 PM",
};

// SVG coordinate space: 800x600
const LISTINGS = [
  { slot: 1, address: "10245 E High Point Dr", agent: "Ana Lopez", x: 160, y: 110, lx: -130, ly: -40 },
  { slot: 2, address: "9620 E Silver Ridge Dr", agent: "Bo Chen",  x: 520, y: 180, lx:  24,  ly: -72 },
  { slot: 3, address: "11021 E Boulder Bend Rd", agent: "Kim Patel", x: 360, y: 420, lx:  28,  ly:  28 },
];

const GATES = [
  { name: "Main Gate", x: 96,  y: 560 },
  { name: "Village Gate", x: 680, y: 520 },
];

function shortAddr(a: string) {
  return a.length > 28 ? a.slice(0, 28) + "…" : a;
}

// Basic rectangle intersection for label placement
function intersects(a: {x:number;y:number;w:number;h:number}, b: {x:number;y:number;w:number;h:number}) {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
}

function layoutLabels(items: typeof LISTINGS, boxW = 236, boxH = 56, avoid = true) {
  const placed: {x:number;y:number;w:number;h:number}[] = [];
  return items.map((L) => {
    let x = L.x + L.lx;
    let y = L.y + L.ly;
    if (avoid) {
      let tries = 0;
      let rect = { x, y, w: boxW, h: boxH };
      while (placed.some((p) => intersects(rect, p)) && tries < 24) {
        // Nudge down-right staircase
        x += 10; y += 14; rect = { x, y, w: boxW, h: boxH }; tries++;
      }
      placed.push(rect);
    } else {
      placed.push({ x, y, w: boxW, h: boxH });
    }
    return { ...L, labelX: x, labelY: y, boxW, boxH } as const;
  });
}

export default function DMMap() {
  const [showRoute, setShowRoute] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [avoidCollisions, setAvoidCollisions] = useState(true);

  const laid = useMemo(() => layoutLabels(LISTINGS, 236, 56, avoidCollisions), [avoidCollisions]);

  // Route path (slot order 1→2→3). Real app would respect admin ordering
  const routeD = useMemo(() => {
    const pts = LISTINGS.sort((a,b)=> a.slot - b.slot).map(p => `${p.x},${p.y}`).join(" ");
    return `M ${pts.replace(/\s+/g, " L ")}`;
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-neutral-900">
      <div className="mx-auto max-w-5xl p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{TOUR.title}</h1>
            <div className="text-sm text-neutral-700">{TOUR.date} • {TOUR.time}</div>
            <div className="text-xs text-neutral-500 mt-1">Mock map for layout only. Not to scale.</div>
          </div>
          <div className="text-right space-y-2">
            <div className="flex items-center gap-2 justify-end text-xs">
              <label className="flex items-center gap-1"><input type="checkbox" checked={showRoute} onChange={e=>setShowRoute(e.target.checked)} /> Show route</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={showLabels} onChange={e=>setShowLabels(e.target.checked)} /> Show labels</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={avoidCollisions} onChange={e=>setAvoidCollisions(e.target.checked)} /> Avoid overlap</label>
            </div>
            <button className="px-4 py-2 rounded-xl border bg-white text-sm">Download JPG</button>
          </div>
        </div>

        {/* Map */}
        <div className="mt-4 rounded-2xl border overflow-hidden bg-neutral-100">
          <svg viewBox="0 0 800 600" className="w-full h-auto block">
            <defs>
              {/* Background gradient */}
              <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eef2ff" />
                <stop offset="100%" stopColor="#f8fafc" />
              </linearGradient>
              {/* Arrow marker */}
              <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L9,3 L0,6 Z" fill="#111827" />
              </marker>
              {/* Drop shadow for labels */}
              <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#000" floodOpacity="0.15" />
              </filter>
              {/* Gate icon */}
              <g id="gateIcon">
                <rect x="-8" y="-6" width="16" height="12" rx="2" fill="#111827" />
                <rect x="-5" y="-3" width="10" height="6" rx="1" fill="#fff" />
              </g>
            </defs>

            {/* Background */}
            <rect x="0" y="0" width="800" height="600" fill="url(#bg)" />

            {/* Community boundary */}
            <path d="M60 80 L740 60 L760 260 L680 520 L120 560 L40 280 Z" fill="#dbeafe" stroke="#60a5fa" strokeWidth="2" />

            {/* Main roads */}
            <g stroke="#9ca3af" strokeWidth="6" strokeLinecap="round">
              <path d="M100 120 L700 150" />
              <path d="M150 500 L650 480" />
              <path d="M200 180 L220 420 L560 430" />
            </g>

            {/* Minor roads */}
            <g stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round">
              <path d="M520 180 L650 260 L680 520" />
              <path d="M160 110 L120 210 L150 500" />
              <path d="M360 420 L300 350 L220 300" />
            </g>

            {/* Gates */}
            {GATES.map((g) => (
              <g key={g.name} transform={`translate(${g.x},${g.y})`}>
                <use href="#gateIcon" />
                <text x={0} y={-12} textAnchor="middle" fontFamily="ui-sans-serif, system-ui" fontSize="10" fill="#111827">{g.name}</text>
              </g>
            ))}

            {/* Optional route line */}
            {showRoute && (
              <g>
                <path d={routeD} fill="none" stroke="#111827" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#arrow)" />
                {/* Waypoint dots along the route */}
                {LISTINGS.map((p) => (
                  <circle key={`wp-${p.slot}`} cx={p.x} cy={p.y} r={3} fill="#111827" />
                ))}
              </g>
            )}

            {/* Houses: pins + callouts */}
            {laid.map((L) => {
              const labelX = L.labelX; const labelY = L.labelY; const boxW = L.boxW; const boxH = L.boxH;
              // Curved leader: start at box mid-edge, curve toward pin
              const startX = labelX + (L.lx > 0 ? 0 : boxW);
              const startY = labelY + boxH / 2;
              const ctrlX  = (startX + L.x) / 2 + (L.lx > 0 ? 20 : -20);
              const ctrlY  = (startY + L.y) / 2 - 10;
              const pathD  = `M ${startX},${startY} Q ${ctrlX},${ctrlY} ${L.x},${L.y}`;
              return (
                <g key={L.slot}>
                  {/* Leader line */}
                  <path d={pathD} fill="none" stroke="#111827" strokeWidth={2} markerEnd="url(#arrow)" />

                  {/* Label box */}
                  {showLabels && (
                    <g filter="url(#shadow)">
                      <rect x={labelX} y={labelY} width={boxW} height={boxH} rx={10} fill="#ffffff" stroke="#e5e7eb" />
                      <text x={labelX + 12} y={labelY + 20} fontFamily="ui-sans-serif, system-ui" fontSize="12" fill="#111827">
                        <tspan fontWeight="700">#{L.slot}</tspan>
                        <tspan> • {shortAddr(L.address)}</tspan>
                      </text>
                      <text x={labelX + 12} y={labelY + 38} fontFamily="ui-sans-serif, system-ui" fontSize="11" fill="#4b5563">
                        Agent: {L.agent}
                      </text>
                    </g>
                  )}

                  {/* Pin */}
                  <g>
                    <circle cx={L.x} cy={L.y} r={11} fill="#111827" />
                    <circle cx={L.x} cy={L.y} r={7} fill="#ffffff" />
                    <text x={L.x} y={L.y - 16} textAnchor="middle" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="700" fill="#111827">{L.slot}</text>
                  </g>
                </g>
              );
            })}

            {/* North arrow & scale */}
            <g>
              <path d="M760 80 l10 -24 l10 24 z" fill="#111827" />
              <text x="770" y="90" textAnchor="middle" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill="#111827">N</text>
              <g transform="translate(24,564)">
                <rect x="0" y="0" width="160" height="10" fill="#111827" rx="2" />
                <rect x="80" y="0" width="80" height="10" fill="#e5e7eb" rx="2" />
                <text x="0" y="-6" fontFamily="ui-sans-serif, system-ui" fontSize="10" fill="#111827">Scale (mock)</text>
              </g>
            </g>
          </svg>
        </div>

        {/* Legend */}
        <div className="mt-4 grid md:grid-cols-3 gap-4 text-sm">
          {LISTINGS.sort((a,b)=> a.slot - b.slot).map((L) => (
            <div key={L.slot} className="rounded-xl border p-3 bg-white">
              <div className="text-xs text-neutral-500">Stop #{L.slot}</div>
              <div className="font-semibold">{L.address}</div>
              <div className="text-neutral-600">Agent: {L.agent}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
