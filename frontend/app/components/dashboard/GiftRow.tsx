"use client";

import { Gift, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { voice } from "@/content/voice";
import { Spinner } from "@/components/feedback/Spinner";
import { Toggle } from "@/components/ui/toggle";
import { SwipeRow } from "@/components/dashboard/SwipeRow";
import { formatGiftPrice } from "@/lib/format";
import { safeHttpUrl } from "@/lib/safe-url";
import type { OwnerGift } from "@/lib/types";

type GiftRowProps = {
  gift: OwnerGift;
  categoryName: string;
  busy: boolean;
  onEdit: () => void;
  onToggleVisibility: () => void;
  onConfirmDelete: () => void;
  refreshing?: boolean;
  onRefreshPrice?: () => void;
};

export function GiftRow({
  gift,
  categoryName,
  busy,
  onEdit,
  onToggleVisibility,
  onConfirmDelete,
  refreshing = false,
  onRefreshPrice,
}: GiftRowProps) {
  const price = formatGiftPrice(gift) ?? voice.list.noPrice;
  const imageUrl = safeHttpUrl(gift.image_url);
  const refresh =
    onRefreshPrice && safeHttpUrl(gift.purchase_url)
      ? [
          {
            label: voice.dashboard.gifts.priceRefresh.action,
            icon: RefreshCw,
            onSelect: onRefreshPrice,
            busy: refreshing,
          },
        ]
      : [];
  return (
    <SwipeRow
      id={gift.id}
      handleLabel={voice.dashboard.categories.reorder(gift.name)}
      menuLabel={voice.dashboard.rows.menu(gift.name)}
      actions={[
        { label: voice.dashboard.gifts.modify, icon: Pencil, onSelect: onEdit },
        ...refresh,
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
        <p className="text-small flex min-w-0 items-center gap-1.5 text-soft">
          {refreshing ? (
            <Spinner size="sm" label={voice.dashboard.gifts.priceRefresh.loading} />
          ) : null}
          <span className="truncate">
            {price} · {categoryName}
          </span>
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
