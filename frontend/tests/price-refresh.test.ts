import { describe, expect, it } from "vitest";
import { readPriceRefresh } from "@/lib/price-refresh";

const current = { price: "49.90", old_price: null, currency: "EUR" };

describe("readPriceRefresh", () => {
  it("returns only price, old price and currency when the shop price moved", () => {
    const result = readPriceRefresh(
      { price: "39,90", old_price: "49.9", currency: "eur" },
      current,
    );
    expect(result).toEqual({
      outcome: "updated",
      patch: { price: "39.90", old_price: "49.90", currency: "EUR" },
    });
  });

  it("says unchanged when the three fields already match", () => {
    const result = readPriceRefresh({ price: "49.9", old_price: null, currency: null }, current);
    expect(result).toEqual({
      outcome: "unchanged",
      patch: { price: "49.90", old_price: null, currency: "EUR" },
    });
  });

  it("counts a new currency or a vanished old price as an update", () => {
    expect(
      readPriceRefresh({ price: "49.90", old_price: null, currency: "USD" }, current).outcome,
    ).toBe("updated");
    expect(
      readPriceRefresh(
        { price: "49.90", old_price: null, currency: "EUR" },
        { ...current, old_price: "59.90" },
      ).outcome,
    ).toBe("updated");
  });

  it("reports no price when the shop shows none or the scrape failed", () => {
    expect(readPriceRefresh({ price: null, old_price: "10", currency: "EUR" }, current)).toEqual({
      outcome: "none",
    });
    expect(readPriceRefresh({ price: "n/a", old_price: null, currency: null }, current)).toEqual({
      outcome: "none",
    });
    expect(readPriceRefresh(null, current)).toEqual({ outcome: "none" });
  });
});
