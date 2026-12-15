import { Loader2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { isDirectUrl, MEDIA_BUCKET, safeFileName, signPaths } from "@/lib/media";

export type FieldType = "text" | "textarea" | "date" | "url" | "number" | "checkbox" | "image" | "select";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  step?: string;
  /** Image fields only: larger pictures are scaled down to this many pixels before upload. */
  maxSize?: number;
  options?: { value: string; label: string }[];
}

export type FormValues = Record<string, string | boolean>;

/** Turns a saved row into form values. */
export function toFormValues(fields: Field[], row: Record<string, unknown> | null | undefined): FormValues {
  const values: FormValues = {};
  for (const f of fields) {
    const v = row?.[f.name];
    if (f.type === "checkbox") values[f.name] = v === true;
    else values[f.name] = v === null || v === undefined ? "" : String(v);
  }
  return values;
}

/** Turns form values into what gets saved; optional blanks become empty. */
export function toRowValues(fields: Field[], values: FormValues): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.name];
    if (f.type === "checkbox") row[f.name] = v === true;
    else if (f.type === "number") row[f.name] = v === "" || v === undefined ? 0 : Number(v);
    else if (f.type === "text" || f.type === "textarea") row[f.name] = typeof v === "string" ? v.trim() : "";
    else row[f.name] = typeof v === "string" && v.trim() ? v.trim() : null;
  }
  return row;
}

export async function uploadMedia(file: File, folder: string): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}

/** Scales a large picture down in the browser so small portraits stay quick to load. */
async function shrinkImage(file: File, max: number): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = max / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ? new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function useViewableSrc(value: string): string | null {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!value) {
      setSrc(null);
      return;
    }
    if (isDirectUrl(value)) {
      setSrc(value);
      return;
    }
    let cancelled = false;
    void signPaths([value]).then((map) => {
      if (!cancelled) setSrc(map.get(value) ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [value]);
  return src;
}

function ImageInput({ id, value, maxSize, onChange }: { id: string; value: string; maxSize: number | undefined; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const preview = useViewableSrc(value);
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-secondary">
        {busy ? (
          <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
        ) : preview ? (
          <img src={preview} alt="" className="size-full object-cover" />
        ) : (
          <Upload className="size-5 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <Input
          id={id}
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            (maxSize ? shrinkImage(file, maxSize) : Promise.resolve(file))
              .then((picture) => uploadMedia(picture, "covers"))
              .then(onChange)
              .catch(() => toast.error("That photo couldn't be uploaded. Photos can be up to 50 MB."))
              .finally(() => setBusy(false));
          }}
        />
        {value ? (
          <button type="button" className="text-xs text-muted-foreground underline" onClick={() => onChange("")}>
            Remove photo
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ResourceForm({
  fields,
  values,
  onChange,
  idPrefix,
}: {
  fields: Field[];
  values: FormValues;
  onChange: (next: FormValues) => void;
  idPrefix: string;
}) {
  const set = (name: string, v: string | boolean) => onChange({ ...values, [name]: v });
  return (
    <div className="space-y-4">
      {fields.map((f) => {
        const id = `${idPrefix}-${f.name}`;
        const value = values[f.name];
        const text = typeof value === "string" ? value : "";
        if (f.type === "checkbox") {
          return (
            <div key={f.name} className="flex items-start gap-3">
              <Checkbox id={id} checked={value === true} onCheckedChange={(c) => set(f.name, c === true)} className="mt-0.5" />
              <div>
                <Label htmlFor={id}>{f.label}</Label>
                {f.help ? <p className="text-xs text-muted-foreground">{f.help}</p> : null}
              </div>
            </div>
          );
        }
        return (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={id}>
              {f.label}
              {f.required ? <span className="text-destructive"> *</span> : null}
            </Label>
            {f.type === "textarea" ? (
              <Textarea id={id} rows={4} value={text} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "image" ? (
              <ImageInput id={id} value={text} maxSize={f.maxSize} onChange={(v) => set(f.name, v)} />
            ) : f.type === "select" ? (
              <select
                id={id}
                value={text}
                onChange={(e) => set(f.name, e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              >
                {f.required ? null : <option value="">None</option>}
                {(f.options ?? []).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={id}
                type={f.type === "url" ? "url" : f.type}
                step={f.step}
                required={f.required === true}
                value={text}
                placeholder={f.placeholder}
                onChange={(e) => set(f.name, e.target.value)}
              />
            )}
            {f.help ? <p className="text-xs text-muted-foreground">{f.help}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
