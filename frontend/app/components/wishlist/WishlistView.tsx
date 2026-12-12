"use client";

import { useMemo } from "react";
import { voice } from "@/content/voice";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Spinner } from "@/components/feedback/Spinner";
import { Notice } from "@/components/feedback/Notice";
import { CategoryBar } from "@/components/wishlist/CategoryBar";
import { CategorySection } from "@/components/wishlist/CategorySection";
import { GiftGridSkeleton } from "@/components/wishlist/GiftCardSkeleton";
import { OwnerEditSheet } from "@/components/wishlist/OwnerEditSheet";
import { GiftNavigator } from "@/components/wishlist/GiftNavigator";
import type { ViewerRole } from "@/components/wishlist/ReservationControl";
import { WishlistHeader } from "@/components/wishlist/WishlistHeader";
import { WishlistHeaderSkeleton } from "@/components/wishlist/WishlistHeaderSkeleton";
import { useActionToast } from "@/hooks/use-action-toast";
import { useAuth } from "@/hooks/use-auth";
import { usePublicWishlist } from "@/hooks/use-public-wishlist";
import { useReservationActions } from "@/hooks/use-reservation-actions";
import { useViewMode } from "@/hooks/use-view-mode";
import { fireReservationConfetti } from "@/lib/confetti";
import { detailHref } from "@/lib/gift-detail";
import type { PublicGift } from "@/lib/types";
import { resolveViewer } from "@/lib/viewer";
import { groupGiftsByCategory } from "@/lib/wishlist-groups";

export function WishlistView({ slug }: { slug: string }) {
  const { status, isOwner } = useAuth();
  const { data, error, loading, refetch, patchGift } = usePublicWishlist(slug);
  const { view, hrefFor, switchTo } = useViewMode();
  const loginHref = `/connexion?next=${encodeURIComponent(`/l/${slug}`)}`;
  const viewer: ViewerRole = resolveViewer({
    status,
    isOwner,
    reservationsVisible: data?.reservations_visible,
  });

  const actions = useReservationActions({
    onReserved: (id) => {
      patchGift(id, { is_reserved: true, reserved_by_me: true });
      void fireReservationConfetti();
    },
    onCancelled: (id) => patchGift(id, { is_reserved: false, reserved_by_me: false }),
    onConflict: refetch,
  });

  useActionToast(actions.message);

  const groups = useMemo(
    () => (data ? groupGiftsByCategory(data.categories, data.gifts, { dropEmpty: true }) : []),
    [data],
  );

  if (loading) {
    return (
      <>
        <WishlistHeaderSkeleton />
        <section className="container pt-12" aria-busy="true">
          <Spinner label={voice.list.loading} className="mb-6 flex justify-center" />
          <GiftGridSkeleton />
        </section>
      </>
    );
  }

  if (error || !data) {
    return (
      <section className="container pt-8">
        <ErrorPanel message={error ?? voice.list.notFound} onRetry={refetch} />
      </section>
    );
  }

  const giftProps = {
    viewer,
    loginHref,
    pendingId: actions.pendingId,
    onReserve: actions.reserve,
    onCancel: actions.cancel,
    detailHref: (giftId: PublicGift["id"]) => detailHref(slug, giftId, view),
  };

  return (
    <>
      {viewer === "owner" ? (
        <div className="container pt-8 md:pt-10">
          <Notice title={voice.list.ownerTitle}>{voice.list.ownerText}</Notice>
        </div>
      ) : null}
      <WishlistHeader
        wishlist={data.wishlist}
        giftCount={data.gifts.length}
        view={view}
        hrefFor={hrefFor}
        onSelect={switchTo}
        action={<OwnerEditSheet viewer={viewer} />}
      />
      {viewer === "anonymous" ? (
        <div className="container mt-6">
          <Notice href={loginHref} linkLabel={voice.list.anonymousLink}>
            {voice.list.anonymousText}
          </Notice>
        </div>
      ) : null}
      {groups.length === 0 ? (
        <section className="container pt-12">
          <EmptyState title={voice.list.emptyTitle} text={voice.list.emptyText} />
        </section>
      ) : view === "naviguer" ? (
        <GiftNavigator groups={groups} {...giftProps} />
      ) : (
        <div className="container flex flex-col gap-4 pt-8 md:pt-12">
          <CategoryBar groups={groups} />
          {groups.map((group, index) => (
            <CategorySection key={group.key} group={group} index={index} {...giftProps} />
          ))}
        </div>
      )}
    </>
  );
}
