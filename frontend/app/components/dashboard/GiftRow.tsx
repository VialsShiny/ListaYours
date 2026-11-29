"use client";

import { Gift, Pencil, Trash2 } from "lucide-react";
import { voice } from "@/content/voice";
import { Toggle } from "@/components/ui/toggle";
import { SwipeRow } from "@/components/dashboard/SwipeRow";
import { formatPrice } from "@/lib/format";
import { safeHttpUrl } from "@/lib/safe-url";
import type { OwnerGift } from "@/lib/types";

type GiftRowProps = {
  gift: OwnerGift;
  categoryName: string;
  busy: boolean;
  onEdit: () => void;
  onToggleVisibility: () => void;
  onConfirmDelete: () => void;
};

export function GiftRow({
  gift,
  categoryName,
  busy,
  onEdit,
  onToggleVisibility,
  onConfirmDelete,
}: GiftRowProps) {
  const price = formatPrice(gift.price, gift.currency) ?? voice.list.noPrice;
  const imageUrl = safeHttpUrl(gift.image_url);
  return (
    <SwipeRow
      id={gift.id}
      handleLabel={voice.dashboard.categories.reorder(gift.name)}
      menuLabel={voice.dashboard.rows.menu(gift.name)}
      actions={[
        { label: voice.dashboard.gifts.modify, icon: Pencil, onSelect: onEdit },
        {
          label: voice.dashboard.gifts.remove,
          icon: Trash2,
          onSelect: onConfirmDelete,
          destructive: true,
        },
      ]}
      className="list-row list-row-compact"
    >
      <div className="thumb thumb-sm">
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex size-full items-center justify-center text-soft" aria-hidden="true">
            <Gift className="size-4" strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="display-card truncate text-[16px] md:text-lead">{gift.name}</p>
        <p className="text-small truncate text-soft">
          {price} · {categoryName}
        </p>
      </div>
      <Toggle
        id={`gift-${gift.id}-visible`}
        label={
          <>
            {voice.dashboard.gifts.visible}
            <span className="sr-only"> : {gift.name}</span>
          </>
        }
        size="sm"
        labelHidden
        checked={gift.is_visible}
        disabled={busy}
        onChange={onToggleVisibility}
        className="shrink-0 gap-0"
      />
    </SwipeRow>
  );
}
