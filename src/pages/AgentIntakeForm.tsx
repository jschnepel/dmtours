import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { UploadCloud, X, CheckCircle2 } from "lucide-react";
import { useTourStore } from "@/state/tour-store";

type FormState = {
  address: string;
  subdivision: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  showStart: string;
  showEnd: string;
  agentName: string;
  agentEmail: string;
  agentPhone: string;
  brokerage: string;
  notes: string;
  consent: boolean;
  files: File[];
};

const initialState: FormState = {
  address: "",
  subdivision: "",
  price: "",
  beds: "",
  baths: "",
  sqft: "",
  showStart: "",
  showEnd: "",
  agentName: "",
  agentEmail: "",
  agentPhone: "",
  brokerage: "",
  notes: "",
  consent: false,
  files: [],
};

export default function AgentIntakeForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { submitListing } = useTourStore();

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.price.trim()) e.price = "Price is required";
    if (!form.beds.trim()) e.beds = "Beds required";
    if (!form.baths.trim()) e.baths = "Baths required";
    if (!form.sqft.trim()) e.sqft = "SqFt required";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.agentEmail)) e.agentEmail = "Valid email required";
    if (!form.agentName.trim()) e.agentName = "Agent name required";
    if (!form.agentPhone.trim()) e.agentPhone = "Phone required";
    if (!form.brokerage.trim()) e.brokerage = "Brokerage required";
    if (!form.showStart) e.showStart = "Start time required";
    if (!form.showEnd) e.showEnd = "End time required";
    if (!form.consent) e.consent = "Consent required";
    if (form.files.length === 0) e.files = "At least one photo required";
    if (form.files.length > 3) e.files = "Max 3 photos";
    const tooBig = form.files.find((f) => f.size > 10 * 1024 * 1024);
    if (tooBig) e.files = "Each photo must be under 10 MB";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onPickFiles(ev: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(ev.target.files || []);
    const filtered = files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f.name));
    setForm((prev) => ({ ...prev, files: [...prev.files, ...filtered].slice(0, 3) }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(idx: number) {
    setForm((prev) => ({ ...prev, files: prev.files.filter((_, i) => i !== idx) }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccess(null);
    if (!validate()) return;
    setSubmitting(true);
    setTimeout(() => {
      submitListing({
        address: form.address,
        subdivision: form.subdivision,
        price: Number(form.price),
        beds: Number(form.beds),
        baths: Number(form.baths),
        sqft: Number(form.sqft),
        photoUrl: form.files[0] ? URL.createObjectURL(form.files[0]) : "https://picsum.photos/seed/new/800/600",
        agent: {
          name: form.agentName,
          phone: form.agentPhone,
          email: form.agentEmail,
          brokerage: form.brokerage,
        },
      });
      setSubmitting(false);
      setSuccess("Submitted! It’s now pending admin approval.");
      setForm(initialState);
    }, 400);
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-4xl p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-black text-white grid place-items-center font-bold">DM</div>
            <div>
              <div className="text-xl md:text-2xl font-bold">Submit a Listing</div>
              <div className="text-xs text-neutral-500">One form. Takes ~2 minutes.</div>
            </div>
          </div>
          <Badge className="bg-black">This Week</Badge>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg md:text-xl">Listing details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-6">
              <section className="grid md:grid-cols-12 gap-4">
                <div className="md:col-span-8">
                  <Label htmlFor="address">
                    Property address<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="address"
                    placeholder="123 Main St, Scottsdale, AZ"
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                    aria-invalid={!!errors.address}
                  />
                  {errors.address && <p className="text-sm text-red-600 mt-1">{errors.address}</p>}
                </div>
                <div className="md:col-span-4">
                  <Label htmlFor="subdivision">Subdivision</Label>
                  <Input
                    id="subdivision"
                    placeholder="(optional)"
                    value={form.subdivision}
                    onChange={(e) => set("subdivision", e.target.value)}
                  />
                </div>
              </section>

              <section className="grid md:grid-cols-12 gap-4">
                <div className="md:col-span-3">
                  <Label htmlFor="price">
                    Price<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g., 2500000"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    aria-invalid={!!errors.price}
                  />
                  {errors.price && <p className="text-sm text-red-600 mt-1">{errors.price}</p>}
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="beds">
                    Beds<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="beds"
                    type="number"
                    inputMode="numeric"
                    placeholder="4"
                    value={form.beds}
                    onChange={(e) => set("beds", e.target.value)}
                    aria-invalid={!!errors.beds}
                  />
                  {errors.beds && <p className="text-sm text-red-600 mt-1">{errors.beds}</p>}
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="baths">
                    Baths<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="baths"
                    type="number"
                    inputMode="numeric"
                    step="0.5"
                    placeholder="3.5"
                    value={form.baths}
                    onChange={(e) => set("baths", e.target.value)}
                    aria-invalid={!!errors.baths}
                  />
                  {errors.baths && <p className="text-sm text-red-600 mt-1">{errors.baths}</p>}
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="sqft">
                    SqFt<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="sqft"
                    type="number"
                    inputMode="numeric"
                    placeholder="3800"
                    value={form.sqft}
                    onChange={(e) => set("sqft", e.target.value)}
                    aria-invalid={!!errors.sqft}
                  />
                  {errors.sqft && <p className="text-sm text-red-600 mt-1">{errors.sqft}</p>}
                </div>
              </section>

              <section className="grid md:grid-cols-12 gap-4">
                <div className="md:col-span-6">
                  <Label htmlFor="showStart">
                    Showing start<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="showStart"
                    type="datetime-local"
                    value={form.showStart}
                    onChange={(e) => set("showStart", e.target.value)}
                    aria-invalid={!!errors.showStart}
                  />
                  {errors.showStart && <p className="text-sm text-red-600 mt-1">{errors.showStart}</p>}
                </div>
                <div className="md:col-span-6">
                  <Label htmlFor="showEnd">
                    Showing end<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="showEnd"
                    type="datetime-local"
                    value={form.showEnd}
                    onChange={(e) => set("showEnd", e.target.value)}
                    aria-invalid={!!errors.showEnd}
                  />
                  {errors.showEnd && <p className="text-sm text-red-600 mt-1">{errors.showEnd}</p>}
                </div>
              </section>

              <section className="grid md:grid-cols-12 gap-4">
                <div className="md:col-span-4">
                  <Label htmlFor="agentName">
                    Agent name<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="agentName"
                    value={form.agentName}
                    onChange={(e) => set("agentName", e.target.value)}
                    aria-invalid={!!errors.agentName}
                  />
                  {errors.agentName && <p className="text-sm text-red-600 mt-1">{errors.agentName}</p>}
                </div>
                <div className="md:col-span-4">
                  <Label htmlFor="agentEmail">
                    Agent email<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="agentEmail"
                    type="email"
                    placeholder="name@brokerage.com"
                    value={form.agentEmail}
                    onChange={(e) => set("agentEmail", e.target.value)}
                    aria-invalid={!!errors.agentEmail}
                  />
                  {errors.agentEmail && <p className="text-sm text-red-600 mt-1">{errors.agentEmail}</p>}
                </div>
                <div className="md:col-span-4">
                  <Label htmlFor="agentPhone">
                    Agent phone<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="agentPhone"
                    placeholder="(480) 555-0123"
                    value={form.agentPhone}
                    onChange={(e) => set("agentPhone", e.target.value)}
                    aria-invalid={!!errors.agentPhone}
                  />
                  {errors.agentPhone && <p className="text-sm text-red-600 mt-1">{errors.agentPhone}</p>}
                </div>
                <div className="md:col-span-12">
                  <Label htmlFor="brokerage">
                    Brokerage<span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="brokerage"
                    value={form.brokerage}
                    onChange={(e) => set("brokerage", e.target.value)}
                    aria-invalid={!!errors.brokerage}
                  />
                  {errors.brokerage && <p className="text-sm text-red-600 mt-1">{errors.brokerage}</p>}
                </div>
              </section>

              <section>
                <Label htmlFor="notes">Notes for admin (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Gate instructions, staging notes, etc."
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                />
              </section>

              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>
                    Photos<span className="text-red-600">*</span>
                  </Label>
                  <div className="text-xs text-neutral-500">JPEG/PNG/WebP • up to 3 photos • under 10 MB each</div>
                </div>
                <div
                  className="mt-1 rounded-2xl border-2 border-dashed p-6 bg-white text-center cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="h-6 w-6 mx-auto mb-2" />
                  <div className="font-medium">Drag & drop or click to upload</div>
                  <div className="text-xs text-neutral-500">Hero photo first. You can add up to three.</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={onPickFiles}
                  />
                </div>
                {errors.files && <p className="text-sm text-red-600">{errors.files}</p>}

                {form.files.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                    {form.files.map((f, i) => (
                      <Thumb key={`${f.name}-${i}`} file={f} onRemove={() => removeFile(i)} hero={i === 0} />
                    ))}
                  </div>
                )}
              </section>

              <section className="flex items-start gap-3">
                <Checkbox id="consent" checked={form.consent} onCheckedChange={(v) => set("consent", Boolean(v))} />
                <Label htmlFor="consent" className="text-sm leading-5">
                  I confirm I have rights to submit these details and photos for tour use, and I agree to the program terms.
                </Label>
              </section>
              {errors.consent && <p className="text-sm text-red-600 -mt-4">{errors.consent}</p>}

              <div className="flex items-center gap-3">
                <Button disabled={submitting} type="submit" className="h-11 text-base px-6">
                  {submitting ? "Submitting…" : "Submit listing"}
                </Button>
                <div className="text-xs text-neutral-500">Cutoff: Saturday 11:59 pm</div>
              </div>

              {success && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <Separator />
              <div className="text-xs text-neutral-500">Need help? Email tours@desertmountain.example</div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Thumb({ file, hero, onRemove }: { file: File; hero?: boolean; onRemove: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return (
    <div className="relative rounded-xl overflow-hidden border bg-white">
      {hero && (
        <div className="absolute top-2 left-2 z-10">
          <Badge className="bg-black">Hero</Badge>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt={file.name} className="w-full h-32 object-cover" />}
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-2 right-2 bg-white/90 backdrop-blur rounded-md p-1 border"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="px-2 py-1 text-[11px] text-neutral-600 truncate">{file.name}</div>
    </div>
  );
}
