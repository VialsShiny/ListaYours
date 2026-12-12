"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, X } from "lucide-react";
import { voice } from "@/content/voice";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { ViewerRole } from "@/components/wishlist/ReservationControl";

const DASHBOARD = "/tableau-de-bord";

export const OWNER_EDIT_LINKS = [
  { href: `${DASHBOARD}#parametres`, key: "settings" },
  { href: `${DASHBOARD}#categories`, key: "categories" },
  { href: `${DASHBOARD}#cadeaux`, key: "gifts" },
  { href: `${DASHBOARD}#cadeaux`, key: "addGift" },
  { href: `${DASHBOARD}#cadeaux`, key: "importCsv" },
  { href: "/parametres/compte", key: "account" },
] as const;

/**
 * Owner-only "Modifier" button on the public list: a bottom sheet of links to every admin
 * section, built like the mobile menu (same Drawer, handle, swipe-down dismiss). Renders
 * nothing for visitors and anonymous readers. The dashboard has no query param to open the
 * gift drawer, so "add" and "import" land on the gifts section.
 */
export function OwnerEditSheet({ viewer }: { viewer: ViewerRole }) {
  const [open, setOpen] = useState(false);
  if (viewer !== "owner") return null;
  const close = () => setOpen(false);

  return (
    <Drawer placement="bottom" open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        className="btn btn-secondary w-full md:w-auto"
        aria-label={voice.list.edit.openLabel}
      >
        <Pencil className="size-4" aria-hidden="true" />
        {voice.list.edit.open}
      </DrawerTrigger>
      <DrawerContent className="md:mx-auto md:max-w-[560px]" aria-label={voice.list.edit.title}>
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2">
          <span className="wordmark">{voice.list.edit.title}</span>
          <DrawerClose className="btn btn-sm" aria-label={voice.list.edit.close}>
            {voice.list.edit.close}
            <X className="size-4" aria-hidden="true" />
          </DrawerClose>
        </div>
        <DrawerBody className="flex flex-col pt-2 pb-6">
          <ul className="flex flex-col px-1">
            {OWNER_EDIT_LINKS.map((item) => (
              <li key={item.key} className="hairline">
                <Link
                  href={item.href}
                  className="pressable flex min-h-[64px] items-center justify-between gap-4"
                  onClick={close}
                >
                  <span className="display min-w-0 text-[clamp(1.25rem,6vw,1.75rem)] tracking-[-0.03em]">
                    {voice.list.edit[item.key]}
                  </span>
                  <span aria-hidden="true" className="text-[22px] text-accent">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={DASHBOARD} className="btn btn-primary btn-hero mt-6" onClick={close}>
            {voice.list.edit.dashboard}
          </Link>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
