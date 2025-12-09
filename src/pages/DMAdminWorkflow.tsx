import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  MapPinned,
  ShieldCheck,
  Trash2,
  XCircle,
  Info,
  FileText,
  Map as MapIcon,
  Image as ImageIcon,
  Package,
} from "lucide-react";
import { getApproved, getPending, useTourStore } from "@/state/tour-store";

function createNumberedIcon(num: number) {
  return L.divIcon({
    className: 'custom-numbered-marker',
    html: `<div style="background:#1e40af;color:white;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);">${num}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 0) return;
    const bounds = L.latLngBounds(positions);
    map.fitBounds(bounds.pad(0.15), { maxZoom: 14 });
  }, [positions, map]);
  useEffect(() => {
    if (positions.length === 0) return;
    const timer = setTimeout(() => {
      const bounds = L.latLngBounds(positions);
      map.invalidateSize();
      map.fitBounds(bounds.pad(0.15), { maxZoom: 14 });
    }, 50);
    return () => clearTimeout(timer);
  }, []);
  return null;
}

const StepPill = ({ label, active, done }: { label: string; active?: boolean; done?: boolean }) => (
  <div
    className={`flex items-center gap-2 px-4 py-2 rounded-2xl border ${active ? "bg-black text-white border-black" : "bg-white border-gray-300"}`}
  >
    {done ? <CheckCircle2 className="h-5 w-5" /> : <span className="h-2 w-2 rounded-full bg-current opacity-70" />}
    <span className="font-semibold text-base">{label}</span>
  </div>
);

const HelpTip = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Alert className="bg-blue-50 border-blue-200">
    <Info className="h-4 w-4" />
    <AlertTitle className="font-semibold">{title}</AlertTitle>
    <AlertDescription className="text-sm leading-relaxed">{children}</AlertDescription>
  </Alert>
);

type StepIndex = 0 | 1 | 2 | 3;

export default function AdminWorkflowPrototype() {
  const [step, setStep] = useState<StepIndex>(0);
  const { currentWeek, approveSubmission, rejectSubmission, reorderApproved, setApprovedOrder, publishWeek } = useTourStore();
  const subs = currentWeek.submissions;
  const [orderMode, setOrderMode] = useState<"simple" | "geocluster">("geocluster");
  const [generating, setGenerating] = useState<{ sheetCustomer: boolean; sheetAdmin: boolean; map: boolean }>({
    sheetCustomer: false,
    sheetAdmin: false,
    map: false,
  });
  const [ready, setReady] = useState<{ sheetCustomer: boolean; sheetAdmin: boolean; map: boolean }>({
    sheetCustomer: false,
    sheetAdmin: false,
    map: false,
  });
  const approved = useMemo(() => getApproved(subs), [subs]);
  const pending = useMemo(() => getPending(subs), [subs]);

  const next = () => setStep((prev) => Math.min(3, ((prev + 1) as unknown) as StepIndex));
  const back = () => setStep((prev) => Math.max(0, ((prev - 1) as unknown) as StepIndex));

  function bulkApprove(ids: string[]) {
    ids.forEach((id) => approveSubmission(id));
  }

  function move(idx: number, dir: -1 | 1) {
    reorderApproved(idx, idx + dir);
  }

  function autoOrder(mode: "simple" | "geocluster") {
    setOrderMode(mode);
    const sortedIds = [...approved]
      .sort((a, b) => {
        if (mode === "simple") return a.address.localeCompare(b.address);
        return a.address[0].localeCompare(b.address[0]) || a.address.localeCompare(b.address);
      })
      .map((s) => s.id);
    setApprovedOrder(sortedIds);
  }

  function fakeGenerate(kind: keyof typeof generating) {
    setGenerating((prev) => ({ ...prev, [kind]: true }));
    setTimeout(() => {
      setGenerating((prev) => ({ ...prev, [kind]: false }));
      setReady((prev) => ({ ...prev, [kind]: true }));
    }, 900);
  }

  const allGenerated = ready.sheetCustomer && ready.sheetAdmin && ready.map;

  return (
    <div className="min-h-screen w-full bg-neutral-50 text-neutral-900">
      <div className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-black text-white grid place-items-center font-bold">DM</div>
            <div>
              <div className="text-lg font-bold">DM Tours — Admin</div>
              <div className="text-xs text-neutral-500">Review → Route → Export → Finalize</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="text-sm">
              <ShieldCheck className="h-4 w-4 mr-1" />
              Help
            </Button>
            <Button className="text-sm">Sign out</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="flex items-center gap-3 overflow-x-auto">
          <StepPill label="Review" active={step === 0} done={step > 0} />
          <Separator className="w-8" />
          <StepPill label="Route" active={step === 1} done={step > 1} />
          <Separator className="w-8" />
          <StepPill label="Export" active={step === 2} done={step > 2} />
          <Separator className="w-8" />
          <StepPill label="Finalize" active={step === 3} done={false} />
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" onClick={back} disabled={step === 0} className="h-10 px-4 text-base">
              <ChevronLeft className="h-5 w-5 mr-2" />
              Back
            </Button>
            <Button onClick={next} disabled={step === 3} className="h-10 px-4 text-base">
              Next
              <ChevronRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24 grid gap-6">
        <HelpTip
          title={step === 0 ? "Step 1: Review" : step === 1 ? "Step 2: Route" : step === 2 ? "Step 3: Export" : "Step 4: Finalize"}
        >
          {step === 0 && (
            <>
              Approve the homes you want on this week’s tour. Big green = approve. Red = reject. You can bulk approve with the checkbox.
            </>
          )}
          {step === 1 && <>Choose ordering: <b>Simple</b> (alphabetical; no map) or <b>Geo-cluster</b> (groups nearby homes). Use Up/Down to nudge items.</>}
          {step === 2 && <>Build the files. Click each big button. When all three say Ready, you can Finalize.</>}
          {step === 3 && <>Check the quick list, then Finalize. This locks the week and moves last week to Archive.</>}
        </HelpTip>

        {step === 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Review — Approve or Reject</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Input placeholder="Search address or agent" className="max-w-sm" />
                <div className="flex items-center gap-3 text-sm">
                  <label className="flex items-center gap-2">
                    <Checkbox defaultChecked /> Email verified
                  </label>
                  <label className="flex items-center gap-2">
                    <Checkbox /> Show missing photo
                  </label>
                  <label className="flex items-center gap-2">
                    <Checkbox /> Show duplicates
                  </label>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <BulkApprove subs={pending} onBulk={bulkApprove} />
                </div>
              </div>
              <div className="rounded-2xl border divide-y bg-white">
                {subs.map((s) => (
                  <div key={s.id} className="grid grid-cols-12 gap-2 items-center p-3">
                    <div className="col-span-1">
                      <Checkbox aria-label={`select ${s.id}`} />
                    </div>
                    <div className="col-span-5">
                      <div className="font-semibold text-base">{s.address}</div>
                      <div className="text-sm text-neutral-500">{s.subdivision ?? "—"}</div>
                      <ImageThumbnails photoUrl={s.photoUrl} address={s.address} />
                    </div>
                    <div className="col-span-3 text-sm">
                      <div className="font-medium">Agent: {s.agent.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={s.status === "approved" ? "bg-green-600" : "bg-neutral-200 text-neutral-800"}>
                          {s.status === "approved" ? "Approved" : "Pending"}
                        </Badge>
                      </div>
                    </div>
                    <div className="col-span-3 flex items-center justify-end gap-2">
                      {s.status !== "approved" ? (
                        <>
                          <Button onClick={() => approveSubmission(s.id)} className="px-4 py-6 text-base">
                            <CheckCircle2 className="h-5 w-5 mr-2" />
                            Approve
                          </Button>
                          <RejectDialog onConfirm={() => rejectSubmission(s.id)} />
                        </>
                      ) : (
                        <Badge className="bg-black">Approved</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <div className="grid md:grid-cols-5 gap-6">
            <Card className="md:col-span-3">
              <CardHeader className="pb-1">
                <CardTitle className="text-xl">Route — Order Homes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 p-2 rounded-xl border">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={orderMode === "geocluster"} onCheckedChange={(v) => setOrderMode(v ? "geocluster" : "simple")} />{" "}
                      {orderMode === "geocluster" ? "Geo-cluster" : "Simple"}
                    </label>
                  </div>
                  <Button variant="secondary" onClick={() => autoOrder(orderMode)} className="text-base">
                    Auto order
                  </Button>
                </div>
                <div className="rounded-2xl border divide-y bg-white">
                  {[...approved].map((s, idx) => (
                    <div key={s.id} className="flex items-center p-3 gap-3">
                      <Badge className="bg-black w-10 justify-center">{s.slot ?? idx + 1}</Badge>
                      <div className="flex-1">
                        <div className="font-semibold">{s.address}</div>
                        <div className="text-sm text-neutral-500">{s.subdivision ?? "—"}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={() => move(idx, -1)} className="px-3">
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" onClick={() => move(idx, +1)} className="px-3">
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader className="pb-1">
                <CardTitle className="text-xl">Map Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-[4/3] rounded-2xl border overflow-hidden">
                  {approved.length > 0 ? (
                    <MapContainer
                      center={[approved[0].coords.lat, approved[0].coords.lng]}
                      zoom={13}
                      className="h-full w-full"
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <FitBounds positions={approved.map((s) => [s.coords.lat, s.coords.lng] as [number, number])} />
                      {approved.map((s, idx) => (
                        <Marker key={s.id} position={[s.coords.lat, s.coords.lng]} icon={createNumberedIcon(s.slot ?? idx + 1)}>
                          <Popup>
                            <div className="text-sm font-medium">{s.slot ?? idx + 1}. {s.address}</div>
                          </Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  ) : (
                    <div className="h-full w-full grid place-items-center text-neutral-400">
                      <div className="text-center">
                        <MapIcon className="h-10 w-10 mx-auto mb-2" />
                        <div className="font-medium">No approved homes yet</div>
                        <div className="text-sm">Approve homes in Review to see them on the map</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-3 text-sm text-neutral-600">
                  Ordering help: <b>Simple</b> (alphabetical; no map) • <b>Geo-cluster</b> (group nearby homes to cut drive time)
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 2 && (
          <Card className="opacity-60 pointer-events-none">
            <CardHeader className="pb-1">
              <CardTitle className="text-xl">Export — Build Files</CardTitle>
              <div className="text-sm text-amber-600 font-medium mt-1">Disconnected from DB</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <ExportTile
                  icon={<FileText className="h-7 w-7" />}
                  title="Customer Sheet"
                  generating={false}
                  ready={false}
                  onClick={() => {}}
                />
                <ExportTile
                  icon={<ImageIcon className="h-7 w-7" />}
                  title="Admin Sheet"
                  generating={false}
                  ready={false}
                  onClick={() => {}}
                />
                <ExportTile
                  icon={<MapIcon className="h-7 w-7" />}
                  title="Tour Map"
                  generating={false}
                  ready={false}
                  onClick={() => {}}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button disabled className="text-base">
                  <Package className="h-5 w-5 mr-2" />
                  Download bundle
                </Button>
                <Button variant="outline" disabled>
                  <Download className="h-4 w-4 mr-2" />
                  Customer PDF
                </Button>
                <Button variant="outline" disabled>
                  <Download className="h-4 w-4 mr-2" />
                  Admin PDF
                </Button>
                <Button variant="outline" disabled>
                  <Download className="h-4 w-4 mr-2" />
                  Map PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xl">Finalize — Lock the Week</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <ChecklistItem done={approved.length > 0} label="Homes approved" />
                <ChecklistItem done={approved.every((s) => s.slot)} label="Order set" />
                <ChecklistItem done={allGenerated} label="Reports generated" />
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="lg" className="h-12 text-lg">
                    Finalize Week
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Finalize this week?</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-neutral-600">This locks the list and archives the previous week. You can still download the files anytime.</p>
                  <DialogFooter>
                    <Button variant="secondary">Cancel</Button>
                    <Button className="bg-black" onClick={publishWeek}>
                      Finalize
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function ExportTile({
  icon,
  title,
  generating,
  ready,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  generating: boolean;
  ready: boolean;
  onClick: () => void;
}) {
  return (
    <div className="rounded-2xl border p-4 bg-white flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-black text-white grid place-items-center">{icon}</div>
        <div className="font-semibold text-lg">{title}</div>
      </div>
      {!ready && !generating && (
        <Button className="h-11 text-base" onClick={onClick}>
          Generate
        </Button>
      )}
      {generating && (
        <div className="space-y-2">
          <div className="text-sm">Generating…</div>
          <Progress value={70} />
        </div>
      )}
      {ready && (
        <div className="flex items-center gap-2 text-green-700">
          <CheckCircle2 className="h-5 w-5" /> Ready
        </div>
      )}
    </div>
  );
}

function ChecklistItem({ done, label }: { done?: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border bg-white">
      {done ? <CheckCircle2 className="h-6 w-6 text-green-600" /> : <XCircle className="h-6 w-6 text-neutral-400" />}
      <div className="text-base font-medium">{label}</div>
    </div>
  );
}

function BulkApprove({ subs, onBulk }: { subs: any[]; onBulk: (ids: string[]) => void }) {
  const selectable = subs.map((s) => s.id);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-base">
          Bulk approve
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Bulk approve submissions</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 max-h-[50vh] overflow-auto pr-2">
          {subs.map((s) => (
            <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg border">
              <Checkbox defaultChecked id={`cb-${s.id}`} />
              <label htmlFor={`cb-${s.id}`} className="text-sm">
                <span className="font-medium">{s.address}</span>
                <span className="text-neutral-500"> — {s.agent.name}</span>
              </label>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="secondary">Cancel</Button>
          <Button onClick={() => onBulk(selectable)}>Approve selected</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="px-4 py-6 text-base">
          <Trash2 className="h-5 w-5 mr-2" />
          Reject
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject this submission?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-neutral-600">You can't undo this, but the agent can submit again.</p>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => { onConfirm(); setOpen(false); }} className="bg-red-600">
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImageThumbnails({ photoUrl, address }: { photoUrl: string; address: string }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const images = Array(5).fill(photoUrl);

  const handleClose = () => setSelectedIndex(null);
  const handlePrev = () => {
    if (selectedIndex !== null) setSelectedIndex(selectedIndex === 0 ? images.length - 1 : selectedIndex - 1);
  };
  const handleNext = () => {
    if (selectedIndex !== null) setSelectedIndex(selectedIndex === images.length - 1 ? 0 : selectedIndex + 1);
  };

  return (
    <>
      <div className="flex gap-1 mt-2">
        {images.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => { e.stopPropagation(); setSelectedIndex(idx); }}
            className="w-14 h-10 rounded overflow-hidden border hover:ring-2 hover:ring-blue-500 transition-all cursor-pointer"
          >
            <img src={img} alt={`${address} ${idx + 1}`} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-base">{address} — Photo {selectedIndex !== null ? selectedIndex + 1 : 1} of {images.length}</DialogTitle>
          </DialogHeader>
          <div className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center min-h-[300px]">
            <button type="button" onClick={handlePrev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 z-10">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <img src={selectedIndex !== null ? images[selectedIndex] : ""} alt={address} className="max-w-full max-h-[70vh] object-contain" />
            <button type="button" onClick={handleNext} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 z-10">
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
          <div className="flex justify-center gap-2 mt-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`w-12 h-8 rounded overflow-hidden border-2 transition-all ${selectedIndex === idx ? 'border-blue-500 ring-2 ring-blue-300' : 'border-transparent hover:border-gray-300'}`}
              >
                <img src={img} alt={`${address} ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={handleClose}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
