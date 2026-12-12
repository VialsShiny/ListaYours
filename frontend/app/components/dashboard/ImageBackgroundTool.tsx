"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/feedback/Spinner";
import { SaveCutOutButton } from "@/components/dashboard/SaveCutOutButton";
import { Button } from "@/components/ui/button";
import { voice } from "@/content/voice";
import { safeHttpUrl } from "@/lib/safe-url";
import {
  DEFAULT_TOLERANCE,
  MAX_TOLERANCE,
  removeWhiteBackground,
} from "@/lib/remove-white-background";

const MAX_SIDE = 2048;
type Status = "idle" | "loading" | "ready" | "blocked" | "unreadable";

function loadImage(src: string, cors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    if (cors) image.crossOrigin = "anonymous";
    image.referrerPolicy = "no-referrer";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("load"));
    image.src = src;
  });
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Removes the white background of the gift image entirely in the browser: the picture is drawn on a
 * canvas, filtered by `removeWhiteBackground` and shown in place on a checkerboard. « Utiliser
 * cette image » uploads the result and hands its URL to the form through `onImageSaved`.
 */
type ImageBackgroundToolProps = { imageUrl: string; onImageSaved: (url: string) => void };

export function ImageBackgroundTool({ imageUrl, onImageSaved }: ImageBackgroundToolProps) {
  const labels = voice.dashboard.gifts.background;
  const [open, setOpen] = useState(false);
  const [tolerance, setTolerance] = useState(DEFAULT_TOLERANCE);
  const [status, setStatus] = useState<Status>("idle");
  const [localSource, setLocalSource] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const original = useRef<ImageData | null>(null);
  const source = localSource ?? safeHttpUrl(imageUrl);

  useEffect(() => {
    if (!open || !source) return setStatus("idle");
    let cancelled = false;
    setStatus("loading");
    loadImage(source, true)
      .then((image) => {
        if (cancelled || !canvas.current) return;
        const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.current.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.current.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.current.getContext("2d", { willReadFrequently: true });
        context?.drawImage(image, 0, 0, canvas.current.width, canvas.current.height);
        try {
          original.current =
            context?.getImageData(0, 0, canvas.current.width, canvas.current.height) ?? null;
        } catch {
          return setStatus("blocked");
        }
        setStatus("ready");
      })
      .catch(async () => {
        if (cancelled) return;
        const reachable = await loadImage(source, false).then(
          () => true,
          () => false,
        );
        if (!cancelled) setStatus(reachable ? "blocked" : "unreadable");
      });
    return () => {
      cancelled = true;
    };
  }, [open, source]);

  useEffect(() => {
    const element = canvas.current;
    if (status !== "ready" || !element || !original.current) return;
    element
      .getContext("2d")
      ?.putImageData(removeWhiteBackground(original.current, tolerance), 0, 0);
  }, [status, tolerance]);

  if (!open) {
    return (
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setOpen(true)}>
        {labels.open}
      </Button>
    );
  }

  const message =
    status === "loading"
      ? labels.loading
      : status === "blocked"
        ? `${labels.blocked} ${labels.blockedHint}`
        : status === "unreadable"
          ? labels.unreadable
          : !source
            ? labels.noSource
            : null;

  return (
    <section
      aria-busy={status === "loading" || undefined}
      className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-line p-4"
    >
      <p className="field-help">{labels.intro}</p>
      <label htmlFor="gift-image-tolerance" className="field-label">
        {labels.tolerance} : {tolerance}
      </label>
      <input
        id="gift-image-tolerance"
        type="range"
        className="min-h-11 w-full"
        min={0}
        max={MAX_TOLERANCE}
        value={tolerance}
        onChange={(event) => setTolerance(Number(event.target.value))}
      />
      <label htmlFor="gift-image-file" className="field-label">
        {labels.file}
      </label>
      <input
        id="gift-image-file"
        type="file"
        className="min-h-11 w-full"
        accept="image/*"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (file) setLocalSource(await readFile(file).catch(() => null));
        }}
      />
      {message ? (
        <p role="status" className="field-help flex items-center gap-2">
          {status === "loading" ? <Spinner size="sm" /> : null}
          {message}
        </p>
      ) : null}
      <div
        className={`checkerboard justify-center rounded-[12px] p-2 ${status === "ready" ? "flex" : "hidden"}`}
      >
        <canvas ref={canvas} aria-label={labels.preview} className="max-h-64 max-w-full" />
      </div>
      {status === "ready" ? (
        <SaveCutOutButton
          canvas={canvas}
          onSaved={(url) => {
            onImageSaved(url);
            setOpen(false);
          }}
        />
      ) : null}
      <Button variant="text" size="sm" className="self-start" onClick={() => setOpen(false)}>
        {labels.close}
      </Button>
    </section>
  );
}
