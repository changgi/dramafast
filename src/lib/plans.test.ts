import { describe, expect, it } from "vitest";
import {
  COIN_PACKS,
  PRODUCTS,
  PRODUCT_KINDS,
  SERIES_PASS,
  VIP_TIERS,
  formatKrw,
  grantForKind,
  isCoinPack,
  isProductKind,
  isSeriesPass,
  isVipTier,
  kindForProductId,
  productEnvFor,
} from "@/lib/plans";

describe("monetization catalogue (FoxDramas-measured paywall)", () => {
  it("mirrors the measured coin packs: 1099+1099 (+100%) and 1299+1599 (+120%)", () => {
    expect(COIN_PACKS.map((p) => [p.paidCoins, p.bonusCoins, p.bonusPercent])).toEqual([
      [1099, 1099, 100],
      [1299, 1599, 120],
    ]);
    expect(COIN_PACKS.map((p) => p.priceKrw)).toEqual([38900, 46900]);
    // The bigger pack is cheaper per coin.
    const unitA = COIN_PACKS[0].priceKrw / (COIN_PACKS[0].paidCoins + COIN_PACKS[0].bonusCoins);
    const unitB = COIN_PACKS[1].priceKrw / (COIN_PACKS[1].paidCoins + COIN_PACKS[1].bonusCoins);
    expect(unitB).toBeLessThan(unitA);
  });

  it("has the four measured VIP tiers with the 1-year tier as best value", () => {
    expect(VIP_TIERS.map((t) => [t.kind, t.days, t.priceKrw])).toEqual([
      ["vip_1w", 7, 34900],
      ["vip_2w", 14, 56900],
      ["vip_1m", 30, 73900],
      ["vip_1y", 365, 349000],
    ]);
    expect(VIP_TIERS[3].badge).toBe("최저가");
    // Daily price gets cheaper with longer tiers (1주 → 1년).
    const daily = VIP_TIERS.map((t) => t.priceKrw / t.days);
    expect(daily[1]).toBeLessThan(daily[0]);
    expect(daily[2]).toBeLessThan(daily[1]);
    expect(daily[3]).toBeLessThan(daily[2]);
  });

  it("has the measured series pass: ₩34,900 struck to ₩9,900 / Polar $6.99", () => {
    expect(SERIES_PASS.originalKrw).toBe(34900);
    expect(SERIES_PASS.priceKrw).toBe(9900);
    expect(SERIES_PASS.priceUsd).toBe(6.99);
  });

  it("maps every product kind to its own env var and round-trips via kindForProductId", () => {
    const env: Record<string, string> = {};
    for (const kind of PRODUCT_KINDS) {
      const envName = productEnvFor(kind);
      expect(env[envName]).toBeUndefined();
      env[envName] = `product-${kind}`;
    }
    for (const kind of PRODUCT_KINDS) {
      expect(kindForProductId(`product-${kind}`, env)).toBe(kind);
    }
    expect(kindForProductId("unknown", env)).toBeNull();
    expect(kindForProductId(null, env)).toBeNull();
  });

  it("grants the right coins / VIP days / series pass per kind", () => {
    expect(grantForKind("coins_1099")).toEqual({
      paidCoins: 1099,
      bonusCoins: 1099,
      vipDays: 0,
      seriesPass: false,
    });
    expect(grantForKind("coins_1299").bonusCoins).toBe(1599);
    expect(grantForKind("vip_1w").vipDays).toBe(7);
    expect(grantForKind("vip_1y").vipDays).toBe(365);
    expect(grantForKind("series_pass").seriesPass).toBe(true);
    expect(grantForKind("series_pass").paidCoins).toBe(0);
  });

  it("type guards and formatting", () => {
    expect(isProductKind("vip_1m")).toBe(true);
    expect(isProductKind("early")).toBe(false);
    expect(isCoinPack(PRODUCTS.coins_1099)).toBe(true);
    expect(isVipTier(PRODUCTS.vip_2w)).toBe(true);
    expect(isSeriesPass(PRODUCTS.series_pass)).toBe(true);
    expect(formatKrw(34900)).toBe("₩34,900");
    expect(formatKrw(9900)).toBe("₩9,900");
  });
});
