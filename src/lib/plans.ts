/**
 * DramaFast monetization catalogue — mirrors the FoxDramas paywall measured on
 * 2026-12-26:
 *   · single-episode unlock with coins (paid + bonus wallet)
 *   · "본작 전편 바로 시청" one-series pass  ₩34,900 → ₩9,900  ($6.99)
 *   · 4 VIP tiers: 1주 / 2주 / 1월 / 1년(최저가)
 *   · 2 bonus coin packs: 1099+1099 (+100%) · 1299+1599 (+120%)
 *
 * Each product is a Polar.sh one-time product; its id lives in the env var
 * named by `productEnv`.
 */

export type CoinPack = {
  kind: "coins_1099" | "coins_1299";
  name: string;
  paidCoins: number;
  bonusCoins: number;
  bonusPercent: number;
  priceKrw: number;
  priceUsd: number;
  badge?: string;
  productEnv: "POLAR_PRODUCT_ID_COINS_1099" | "POLAR_PRODUCT_ID_COINS_1299";
};

export type VipTier = {
  kind: "vip_1w" | "vip_2w" | "vip_1m" | "vip_1y";
  name: string;
  days: number;
  priceKrw: number;
  priceUsd: number;
  badge?: string;
  productEnv:
    | "POLAR_PRODUCT_ID_VIP_1W"
    | "POLAR_PRODUCT_ID_VIP_2W"
    | "POLAR_PRODUCT_ID_VIP_1M"
    | "POLAR_PRODUCT_ID_VIP_1Y";
};

export type SeriesPass = {
  kind: "series_pass";
  name: string;
  originalKrw: number;
  priceKrw: number;
  priceUsd: number;
  productEnv: "POLAR_PRODUCT_ID_SERIES_PASS";
};

export type Product = CoinPack | VipTier | SeriesPass;

export const PRODUCT_KINDS = [
  "coins_1099",
  "coins_1299",
  "vip_1w",
  "vip_2w",
  "vip_1m",
  "vip_1y",
  "series_pass",
] as const;

export type ProductKind = (typeof PRODUCT_KINDS)[number];

/** Coins charged for one locked episode (series rows may override). */
export const DEFAULT_UNLOCK_COST = 30;

/** Daily attendance bonus (bonus wallet). */
export const ATTENDANCE_BONUS = 5;

export const COIN_PACKS: readonly CoinPack[] = [
  {
    kind: "coins_1099",
    name: "1099코인 + 1099 보너스",
    paidCoins: 1099,
    bonusCoins: 1099,
    bonusPercent: 100,
    priceKrw: 38900,
    priceUsd: 27.99,
    productEnv: "POLAR_PRODUCT_ID_COINS_1099",
  },
  {
    kind: "coins_1299",
    name: "1299코인 + 1599 보너스",
    paidCoins: 1299,
    bonusCoins: 1599,
    bonusPercent: 120,
    priceKrw: 46900,
    priceUsd: 32.99,
    badge: "최고 혜택",
    productEnv: "POLAR_PRODUCT_ID_COINS_1299",
  },
];

export const VIP_TIERS: readonly VipTier[] = [
  {
    kind: "vip_1w",
    name: "1주 VIP",
    days: 7,
    priceKrw: 34900,
    priceUsd: 24.99,
    productEnv: "POLAR_PRODUCT_ID_VIP_1W",
  },
  {
    kind: "vip_2w",
    name: "2주 VIP",
    days: 14,
    priceKrw: 56900,
    priceUsd: 39.99,
    productEnv: "POLAR_PRODUCT_ID_VIP_2W",
  },
  {
    kind: "vip_1m",
    name: "1월 VIP",
    days: 30,
    priceKrw: 73900,
    priceUsd: 49.99,
    productEnv: "POLAR_PRODUCT_ID_VIP_1M",
  },
  {
    kind: "vip_1y",
    name: "1년 VIP",
    days: 365,
    priceKrw: 349000,
    priceUsd: 249.99,
    badge: "최저가",
    productEnv: "POLAR_PRODUCT_ID_VIP_1Y",
  },
];

export const SERIES_PASS: SeriesPass = {
  kind: "series_pass",
  name: "본작 전편 바로 시청",
  originalKrw: 34900,
  priceKrw: 9900,
  priceUsd: 6.99,
  productEnv: "POLAR_PRODUCT_ID_SERIES_PASS",
};

export const PRODUCTS: Record<ProductKind, Product> = {
  coins_1099: COIN_PACKS[0],
  coins_1299: COIN_PACKS[1],
  vip_1w: VIP_TIERS[0],
  vip_2w: VIP_TIERS[1],
  vip_1m: VIP_TIERS[2],
  vip_1y: VIP_TIERS[3],
  series_pass: SERIES_PASS,
};

export function isProductKind(value: string): value is ProductKind {
  return (PRODUCT_KINDS as readonly string[]).includes(value);
}

export function isCoinPack(product: Product): product is CoinPack {
  return product.kind === "coins_1099" || product.kind === "coins_1299";
}

export function isVipTier(product: Product): product is VipTier {
  return product.kind.startsWith("vip_");
}

export function isSeriesPass(product: Product): product is SeriesPass {
  return product.kind === "series_pass";
}

/** Which env var holds the Polar product id for a kind. */
export function productEnvFor(kind: ProductKind): string {
  return PRODUCTS[kind].productEnv;
}

/** Reverse lookup: Polar product id → our kind. */
export function kindForProductId(
  productId: string | null | undefined,
  env: Partial<Record<string, string | undefined>> = process.env,
): ProductKind | null {
  if (!productId) return null;
  for (const kind of PRODUCT_KINDS) {
    const configured = env[PRODUCTS[kind].productEnv];
    if (configured && configured === productId) return kind;
  }
  return null;
}

/** What a paid order grants. series_pass grants unlocks for one series. */
export function grantForKind(kind: ProductKind): {
  paidCoins: number;
  bonusCoins: number;
  vipDays: number;
  seriesPass: boolean;
} {
  const product = PRODUCTS[kind];
  if (isCoinPack(product)) {
    return { paidCoins: product.paidCoins, bonusCoins: product.bonusCoins, vipDays: 0, seriesPass: false };
  }
  if (isVipTier(product)) {
    return { paidCoins: 0, bonusCoins: 0, vipDays: product.days, seriesPass: false };
  }
  return { paidCoins: 0, bonusCoins: 0, vipDays: 0, seriesPass: true };
}

/** ₩38,900 — Korean won formatting for the FoxDramas-style price rows. */
export function formatKrw(value: number): string {
  return `₩${value.toLocaleString("en-US")}`;
}
