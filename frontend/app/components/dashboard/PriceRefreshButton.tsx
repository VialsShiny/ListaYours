"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { voice } from "@/content/voice";
import { Spinner } from "@/components/feedback/Spinner";
import { StatusMessage } from "@/components/feedback/StatusMessage";
import { Button } from "@/components/ui/button";
import { usePriceRefresh } from "@/hooks/use-price-refresh";
import { formatPrice } from "@/lib/format";
import type { PricePatch } from "@/lib/price-refresh";
import { safeHttpUrl } from "@/lib/safe-url";

type PriceRefreshButtonProps = {
  purchaseUrl: string;
  current: { price: string; old_price: string; currency: string };
  onFill: (patch: PricePatch) => void;
};

/**
 * « Actualiser le prix » inside the gift form: re-reads the shop page and fills the price fields
 * only. Nothing is sent to the API here; saving the form does it.
 */
export function PriceRefreshButton({ purchaseUrl, current, onFill }: PriceRefreshButtonProps) {
  const { state, refresh } = usePriceRefresh();
  const [done, setDone] = useState<string | null>(null);
  const copy = voice.dashboard.gifts.priceRefresh;
  const url = safeHttpUrl(purchaseUrl);
  if (!url) return null;
  const loading = state.phase === "loading";

  async function run(target: string) {
    setDone(null);
    const result = await refresh(target, current);
    if (result.outcome === "error") return;
    onFill(result.patch);
    const shown = formatPrice(result.patch.price, result.patch.currency) ?? result.patch.price;
    setDone(result.outcome === "updated" ? copy.filled(shown) : copy.unchanged(shown));
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        disabled={loading}
        aria-busy={loading || undefined}
        onClick={() => void run(url)}
      >
        {loading ? <Spinner size="sm" /> : <RefreshCw className="size-4" aria-hidden="true" />}
        {loading ? copy.loading : state.phase === "error" ? copy.retry : copy.action}
      </Button>
      <StatusMessage
        message={state.phase === "error" ? state.message : loading ? null : done}
        tone={state.phase === "error" ? "error" : "info"}
        className="text-[14px]"
      />
    </div>
  );
}
