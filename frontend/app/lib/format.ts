import { voice } from "@/content/voice";
import { intlLocale } from "@/lib/locale";

const CURRENCY_PATTERN = /^[A-Z]{3}$/;

/**
 * Parses a price coming from the API ("199.00") or a form ("199,00") into a number.
 * Returns `null` when the value is empty or not numeric.
 */
export function parsePrice(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (normalized === "") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Normalises a currency code to three uppercase letters, defaulting to EUR.
 */
export function normalizeCurrency(currency: string | null | undefined): string {
  const code = (currency ?? "").trim().toUpperCase();
  return CURRENCY_PATTERN.test(code) ? code : "EUR";
}

/**
 * Formats a price in the current locale ("199,00 €", "~ 45,00 €" when approximate). Returns `null` for
 * missing or invalid prices.
 */
export function formatPrice(
  value: string | number | null | undefined,
  currency: string | null | undefined = "EUR",
  approximate = false,
): string | null {
  const amount = parsePrice(value);
  if (amount === null) return null;
  const code = normalizeCurrency(currency);
  let formatted: string;
  try {
    formatted = new Intl.NumberFormat(intlLocale(), { style: "currency", currency: code }).format(
      amount,
    );
  } catch {
    formatted = `${new Intl.NumberFormat(intlLocale(), { minimumFractionDigits: 2 }).format(amount)} ${code}`;
  }
  return approximate ? `~ ${formatted}` : formatted;
}

export type PricedGift = {
  price: string | number | null | undefined;
  currency: string | null | undefined;
  price_eur?: string | null;
  is_price_approximate?: boolean;
};

/**
 * The EUR amount computed by the API when the shop's currency is not the euro, else `null`.
 */
export function eurAmount(gift: PricedGift): string | null {
  if (normalizeCurrency(gift.currency) === "EUR") return null;
  return parsePrice(gift.price_eur) === null ? null : (gift.price_eur ?? null);
}

/**
 * The price a reader should see: the EUR amount when converted, the original otherwise, with the
 * `~` of an approximate price.
 */
export function formatGiftPrice(gift: PricedGift): string | null {
  const eur = eurAmount(gift);
  return eur === null
    ? formatPrice(gift.price, gift.currency, gift.is_price_approximate)
    : formatPrice(eur, "EUR", gift.is_price_approximate);
}

/**
 * True when the old price is strictly greater than the current one.
 */
export function hasDiscount(
  price: string | number | null | undefined,
  oldPrice: string | number | null | undefined,
): boolean {
  const current = parsePrice(price);
  const previous = parsePrice(oldPrice);
  return current !== null && previous !== null && previous > current;
}

/**
 * Formats the "— 199,00 €" price line used on gift cards.
 */
export function formatPriceLine(
  value: string | number | null | undefined,
  currency: string | null | undefined = "EUR",
): string {
  const formatted = formatPrice(value, currency);
  return formatted ? `— ${formatted}` : voice.list.noPriceLine;
}

/**
 * Formats a gift count on three digits ("007") for the rotated counter.
 */
export function formatCounter(count: number): string {
  if (!Number.isFinite(count) || count < 0) return "000";
  return String(Math.floor(count)).padStart(3, "0");
}

/**
 * Formats an ISO date in the current locale ("8 novembre 2026").
 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(intlLocale(), { dateStyle: "long" }).format(date);
}
