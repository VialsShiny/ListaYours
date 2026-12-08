"use client";

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { voice } from "@/content/voice";

type ResultRawViewerProps = {
  json: unknown;
  className?: string;
};

/**
 * "Voir le résultat brut" drawer showing the raw scraper JSON next to the product preview.
 * A debugging aid only: production builds render nothing.
 */
export default function ResultRawViewer({ json, className }: ResultRawViewerProps) {
  const t = voice.dashboard.gifts.preview;
  if (process.env.NODE_ENV === "production") return null;
  return (
    <Drawer>
      <DrawerTrigger className={cn(buttonVariants({ variant: "ghost" }), "self-start", className)}>
        {t.raw}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <p className="eyebrow">Scraper</p>
          <DrawerTitle>{t.rawTitle}</DrawerTitle>
          <DrawerDescription>{t.rawText}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="bg-tile">
          {json ? (
            <pre className="text-micro overflow-auto leading-6 text-ink">
              {JSON.stringify(json, null, 2)}
            </pre>
          ) : (
            <p className="text-secondary text-soft">{t.rawEmpty}</p>
          )}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose className={buttonVariants({ variant: "primary" })}>{t.close}</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
