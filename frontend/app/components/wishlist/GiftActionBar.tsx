"use client";

import { ArrowLeft, ArrowRight, ExternalLink, Link as LinkIcon } from "lucide-react";
import { voice } from "@/content/voice";
import { Button } from "@/components/ui/button";
import { SwapLabel } from "@/components/ui/swap-label";
import { useClipboard } from "@/hooks/use-clipboard";
import { formatPosition } from "@/lib/wishlist-navigation";

type GiftActionBarProps = {
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  shareHref?: string;
  productUrl?: string | null;
  action?: React.ReactNode;
};

/**
 * Fixed bar shared by the Naviguer view and the gift page: copy the gift's link, the "01 / 23"
 * counter between previous/next, the shop link, then the main action (reservation, categories).
 * Phones get a full-width bottom bar with an icon-only copy button and "Voir ↗"; from 1024px it
 * floats bottom-right as a 340px mini-player with full labels. A progress line runs along its
 * top edge. The body gets a matching bottom padding (`styles/action-bar.css`).
 */
export function GiftActionBar({
  index,
  total,
  onPrevious,
  onNext,
  shareHref,
  productUrl,
  action,
}: GiftActionBarProps) {
  const COPY_LABEL = {
    idle: voice.detail.copy,
    copied: voice.detail.copied,
    error: voice.detail.copyFailed,
  };
  const clipboard = useClipboard();
  const progress = total > 0 ? (index + 1) / total : 0;
  return (
    <div className="action-bar" data-rows={action ? "2" : "1"}>
      <div className="progress-line" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="action-bar-grid">
        {shareHref ? (
          <Button
            variant="text"
            className="action-bar-copy"
            onClick={() => void clipboard.copy(new URL(shareHref, window.location.href).href)}
          >
            <LinkIcon className="size-4" aria-hidden="true" />
            <SwapLabel label={COPY_LABEL[clipboard.status]} />
          </Button>
        ) : null}
        <div className="action-bar-counter" role="group" aria-label={voice.detail.counter}>
          <Button
            variant="icon"
            aria-label={voice.list.previous}
            disabled={index <= 0}
            onClick={onPrevious}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <p className="navigator-counter" aria-live="polite" aria-atomic="true">
            <b>{formatPosition(index)}</b>
            <span className="text-soft"> / {formatPosition(total - 1)}</span>
          </p>
          <Button
            variant="icon"
            aria-label={voice.list.next}
            disabled={index >= total - 1}
            onClick={onNext}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        {productUrl ? (
          <a
            href={productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-text action-bar-product"
          >
            <span className="lg:hidden">{voice.detail.productShort}</span>
            <span className="max-lg:hidden">{voice.detail.product}</span>
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ) : null}
        {action ? <div className="action-bar-action">{action}</div> : null}
      </div>
    </div>
  );
}
