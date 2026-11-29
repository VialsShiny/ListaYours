import { GiftPrice } from "@/components/wishlist/GiftPrice";
import type { PublicGift } from "@/lib/types";
import { formatIndex } from "@/lib/wishlist-navigation";

type NavigatorStageProps = {
  gift: PublicGift;
  groupIndex: number;
  groupName: string;
  muted: boolean;
};

/**
 * Text column of the Naviguer view: category label, name, note and price.
 */
export function NavigatorStage({ gift, groupIndex, groupName, muted }: NavigatorStageProps) {
  return (
    <div className="navigator-info">
      <p className="index-tag text-[14px]">
        {formatIndex(groupIndex)} · {groupName}
      </p>
      <h2 className="navigator-title" id="navigator-titre">
        {gift.name}
      </h2>
      {gift.description ? (
        <p className="text-secondary line-clamp-3 text-soft">{gift.description}</p>
      ) : null}
      <GiftPrice
        price={gift.price}
        oldPrice={gift.old_price}
        currency={gift.currency}
        priceEur={gift.price_eur}
        oldPriceEur={gift.old_price_eur}
        approximate={gift.is_price_approximate}
        muted={muted}
        className="navigator-price"
      />
    </div>
  );
}
