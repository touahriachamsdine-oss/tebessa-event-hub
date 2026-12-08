"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";

interface ImageUploadFieldProps {
  value?: string;
  onChange: (url: string) => void;
}

const MAX_DIMENSION = 1600;
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

/** Downscale and re-encode in the browser so uploads stay small (well under the 3 MB server limit). */
async function compressImage(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file; // keep animation
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  if (blob && blob.type === "image/webp") return blob;
  return (
    (await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85))) ?? file
  );
}

export function ImageUploadField({ value, onChange }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const isPlaceholder = !value || value.includes("placehold.co");

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ variant: "destructive", title: t("eventForm.upload.errorType") });
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      toast({ variant: "destructive", title: t("eventForm.upload.errorSize") });
      return;
    }

    setUploading(true);
    try {
      const blob = await compressImage(file);
      const ext = blob.type.split("/")[1] ?? "jpg";
      const body = new FormData();
      body.append("file", blob, `event.${ext}`);
      const res = await fetch("/api/images", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || `HTTP ${res.status}`);
      onChange(data.url);
      toast({ title: t("eventForm.upload.success") });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: t("eventForm.upload.errorGeneric"),
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      {!isPlaceholder && (
        <div className="relative w-full max-w-md overflow-hidden rounded-md border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="aspect-[4/3] w-full object-cover" />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <ImagePlus className="me-2 h-4 w-4" />}
          {uploading ? t("eventForm.upload.uploading") : isPlaceholder ? t("eventForm.upload.button") : t("eventForm.upload.replace")}
        </Button>
        {!isPlaceholder && (
          <Button type="button" variant="ghost" disabled={uploading} onClick={() => onChange("")}>
            <Trash2 className="me-2 h-4 w-4" />
            {t("eventForm.upload.remove")}
          </Button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

export default ImageUploadField;
