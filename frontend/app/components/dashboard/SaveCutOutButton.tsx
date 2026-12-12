"use client";

import { useState } from "react";
import { voice } from "@/content/voice";
import { Spinner } from "@/components/feedback/Spinner";
import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { uploadGiftImage } from "@/lib/api-owner";
import { exportCutOut, MAX_UPLOAD_BYTES } from "@/lib/image-export";
import { notifySuccess } from "@/lib/toast";

type SaveCutOutButtonProps = {
  canvas: React.RefObject<HTMLCanvasElement | null>;
  onSaved: (url: string) => void;
};

/**
 * « Utiliser cette image »: exports the cut-out (WebP, PNG as fallback, 1024 px at most), uploads
 * it and hands back its absolute URL, which becomes the gift's `image_url`.
 */
export function SaveCutOutButton({ canvas, onSaved }: SaveCutOutButtonProps) {
  const labels = voice.dashboard.gifts.background;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!canvas.current) return;
    setSaving(true);
    setError(null);
    try {
      const blob = await exportCutOut(canvas.current);
      if (!blob) throw new Error(labels.saveFailed);
      if (blob.size > MAX_UPLOAD_BYTES) throw new Error(labels.tooHeavy);
      const image = await uploadGiftImage(blob);
      onSaved(new URL(image.url, window.location.origin).href);
      notifySuccess(labels.saved);
    } catch (problem) {
      setError(errorMessage(problem, labels.saveFailed));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="primary"
        size="sm"
        className="self-start"
        disabled={saving}
        aria-busy={saving || undefined}
        onClick={() => void save()}
      >
        {saving ? <Spinner size="sm" /> : null}
        {saving ? labels.saving : error ? labels.retry : labels.use}
      </Button>
      <StatusMessage message={error} tone="error" className="text-[14px]" />
    </div>
  );
}
