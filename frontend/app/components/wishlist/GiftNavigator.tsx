"use client";

import { useEffect, useRef, useState } from "react";
import { voice } from "@/content/voice";
import { ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MicroLabel } from "@/components/layout/MicroLabel";
import { CategoryAccordion } from "@/components/wishlist/CategoryAccordion";
import { CategorySheet } from "@/components/wishlist/CategorySheet";
import { GiftActionBar } from "@/components/wishlist/GiftActionBar";
import { NavigatorCarousel } from "@/components/wishlist/NavigatorCarousel";
import { NavigatorStage } from "@/components/wishlist/NavigatorStage";
import { ReservationControl, type ViewerRole } from "@/components/wishlist/ReservationControl";
import { useGhostParallax } from "@/hooks/use-ghost-parallax";
import { useGiftNavigator } from "@/hooks/use-gift-navigator";
import { useMediaQuery } from "@/hooks/use-media-query";
import { safeHttpUrl } from "@/lib/safe-url";
import type { PublicGift } from "@/lib/types";
import type { GiftGroup } from "@/lib/wishlist-groups";

type GiftNavigatorProps = {
  groups: GiftGroup<PublicGift>[];
  viewer: ViewerRole;
  loginHref: string;
  pendingId: PublicGift["id"] | null;
  onReserve: (giftId: PublicGift["id"]) => void;
  onCancel: (giftId: PublicGift["id"]) => void;
  detailHref?: (giftId: PublicGift["id"]) => string;
};

/**
 * "Naviguer" view: Embla carousel (one gift centred), text column, the fixed action bar (with the
 * categories button and the reservation control on phones), and the desktop accordion panel or
 * the mobile bottom sheet. The ghost word drifts with the mouse.
 */
export function GiftNavigator({
  groups,
  viewer,
  loginHref,
  pendingId,
  onReserve,
  onCancel,
  detailHref,
}: GiftNavigatorProps) {
  const nav = useGiftNavigator(groups);
  const [sheetOpen, setSheetOpen] = useState(false);
  const desktop = useMediaQuery("(min-width: 1024px)");
  const sectionRef = useRef<HTMLElement | null>(null);
  useGhostParallax(sectionRef);

  useEffect(() => {
    if (desktop) setSheetOpen(false);
  }, [desktop]);

  if (!nav.current) return null;
  const { gift, groupIndex, groupKey, groupName } = nav.current;
  const muted = viewer !== "owner" && gift.is_reserved && !gift.reserved_by_me;
  const control = (compact: boolean, className: string) =>
    viewer === "owner" ? null : (
      <ReservationControl
        gift={gift}
        viewer={viewer}
        loginHref={loginHref}
        pending={pendingId === gift.id}
        onReserve={onReserve}
        onCancel={onCancel}
        compact={compact}
        className={className}
      />
    );

  return (
    <section ref={sectionRef} aria-labelledby="navigator-titre" className="container pt-6 md:pt-8">
      <div className="navigator" data-overflow-ok="">
        <p aria-hidden="true" className="ghost-word navigator-ghost">
          {gift.name}
        </p>
        <div className="navigator-main">
          <NavigatorStage gift={gift} groupIndex={groupIndex} groupName={groupName} muted={muted} />
          <NavigatorCarousel
            items={nav.flat}
            index={nav.index}
            motion={nav.motion}
            viewer={viewer}
            detailHref={detailHref}
            onSelect={(index) => {
              if (index !== nav.index) nav.goToIndex(index, "pointer");
            }}
          />
          <p className="navigator-tip text-small text-soft max-lg:hidden">{voice.list.tip}</p>
        </div>
        <aside
          className="navigator-panel material max-lg:hidden"
          aria-label={voice.list.categories}
        >
          <MicroLabel className="px-2 py-1">{voice.list.categories}</MicroLabel>
          <CategoryAccordion
            groups={groups}
            currentGiftId={gift.id}
            currentGroupKey={groupKey}
            viewer={viewer}
            onSelectGift={nav.goToGift}
          />
        </aside>
      </div>
      <GiftActionBar
        index={nav.index}
        total={nav.total}
        onPrevious={() => nav.previous()}
        onNext={() => nav.next()}
        shareHref={detailHref?.(gift.id)}
        productUrl={safeHttpUrl(gift.purchase_url)}
        action={
          desktop ? (
            control(false, "flex-1")
          ) : (
            <>
              <Button variant="secondary" className="flex-1" onClick={() => setSheetOpen(true)}>
                {voice.list.categories}
                <ChevronUp className="size-4" aria-hidden="true" />
              </Button>
              {control(true, "flex-[1.4]")}
            </>
          )
        }
      />
      <CategorySheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        groups={groups}
        currentGiftId={gift.id}
        currentGroupKey={groupKey}
        viewer={viewer}
        onSelectGift={nav.goToGift}
      />
    </section>
  );
}
