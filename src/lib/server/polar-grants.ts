import {
  grantForKind,
  isProductKind,
  kindForProductId,
  type ProductKind,
} from "@/lib/plans";

/* -------------------------------------------------------------------------- */
/* Polar.sh event payload helpers                                             */
/* -------------------------------------------------------------------------- */

export type PolarEventData = Record<string, unknown>;

export type PolarEventEnvelope = {
  id?: string;
  type?: string;
  data?: PolarEventData;
};

/** Event types that grant coins / VIP days / a series pass. */
export const GRANT_EVENT_TYPES = ["order.paid"] as const;

export type PolarProductEnv = Partial<Record<string, string | undefined>>;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/** Product ids can appear as product_id, product.id, or items[].product_id. */
export function extractProductIds(data: PolarEventData): string[] {
  const ids: string[] = [];
  const product = data.product;
  const productObject = asRecord(product);

  for (const candidate of [
    asString(data.product_id),
    typeof product === "string" ? product : null,
    productObject ? asString(productObject.id) : null,
  ]) {
    if (candidate && !ids.includes(candidate)) ids.push(candidate);
  }

  if (Array.isArray(data.items)) {
    for (const item of data.items) {
      const itemRecord = asRecord(item);
      const candidate =
        (itemRecord ? asString(itemRecord.product_id) : null) ??
        (asRecord(itemRecord?.product)
          ? asString((itemRecord?.product as Record<string, unknown>).id)
          : null);
      if (candidate && !ids.includes(candidate)) ids.push(candidate);
    }
  }

  return ids;
}

export type PolarCustomer = {
  id: string | null;
  email: string | null;
  externalId: string | null;
};

export function extractCustomer(data: PolarEventData): PolarCustomer {
  const customer = asRecord(data.customer);
  const metadata = asRecord(data.metadata);
  return {
    id: asString(customer?.id) ?? asString(data.customer_id),
    email:
      asString(customer?.email) ??
      asString(data.customer_email) ??
      asString(asRecord(data.user)?.email),
    externalId: asString(customer?.external_id) ?? asString(metadata?.user_id),
  };
}

/** Which DramaFast product this order is for. Product id mapping wins; metadata.kind is the fallback. */
export function extractKind(
  data: PolarEventData,
  env: PolarProductEnv = process.env,
): ProductKind | null {
  for (const productId of extractProductIds(data)) {
    const kind = kindForProductId(productId, env);
    if (kind) return kind;
  }
  const metadata = asRecord(data.metadata);
  const rawKind = asString(metadata?.kind);
  if (rawKind && isProductKind(rawKind)) return rawKind;
  return null;
}

export function extractSeriesId(data: PolarEventData): string | null {
  const metadata = asRecord(data.metadata);
  return asString(metadata?.series_id);
}

/* -------------------------------------------------------------------------- */
/* Store contract + handler                                                    */
/* -------------------------------------------------------------------------- */

export type DramaPolarStore = {
  /** Insert event_id into drama_polar_events. Returns false if it already exists. */
  claimEvent(eventId: string, type: string): Promise<boolean>;
  markEventProcessed(eventId: string): Promise<void>;
  /** Remove a claimed event so a failed grant can be retried by Polar. */
  releaseEvent(eventId: string): Promise<void>;
  findUserIdByEmail(email: string): Promise<string | null>;
  /** Idempotent on (userId, ref): "duplicate" when the ref was already granted. */
  grantCoins(args: {
    userId: string;
    paidCoins: number;
    bonusCoins: number;
    reason: string;
    ref: string;
  }): Promise<"granted" | "duplicate">;
  grantVip(args: {
    userId: string;
    days: number;
    reason: string;
    ref: string;
  }): Promise<"granted" | "duplicate">;
  grantSeriesPass(args: {
    userId: string;
    seriesId: string;
    reason: string;
    ref: string;
  }): Promise<"granted" | "duplicate">;
};

export type PolarHandleStatus =
  | "processed"
  | "duplicate_event"
  | "ignored"
  | "unmapped_user"
  | "missing_series";

export type PolarHandleResult = {
  eventId: string;
  type: string;
  status: PolarHandleStatus;
  kind: ProductKind | null;
  granted: boolean;
  message: string;
};

/**
 * Process a verified Polar webhook event exactly once.
 *
 * - `order.paid` → coin pack: paid + bonus coins · VIP tier: extends VIP ·
 *   series pass: unlocks every episode of the series in metadata.series_id.
 * - Duplicate event ids (same webhook-id) are skipped without touching wallets.
 * - Unknown product ids are acknowledged and ignored.
 */
export async function handlePolarEvent(input: {
  eventId: string;
  event: PolarEventEnvelope;
  store: DramaPolarStore;
  env?: PolarProductEnv;
}): Promise<PolarHandleResult> {
  const { eventId, event, store } = input;
  const env = input.env ?? process.env;
  const type = event.type ?? "unknown";
  const data = asRecord(event.data) ?? {};

  if (!(GRANT_EVENT_TYPES as readonly string[]).includes(type)) {
    return {
      eventId,
      type,
      status: "ignored",
      kind: null,
      granted: false,
      message: `Event type ${type} does not grant anything.`,
    };
  }

  const kind = extractKind(data, env);
  if (!kind) {
    return {
      eventId,
      type,
      status: "ignored",
      kind: null,
      granted: false,
      message: "Unknown product id — nothing granted.",
    };
  }

  const grant = grantForKind(kind);
  const seriesId = grant.seriesPass ? extractSeriesId(data) : null;
  if (grant.seriesPass && !seriesId) {
    return {
      eventId,
      type,
      status: "missing_series",
      kind,
      granted: false,
      message: "series_pass order without metadata.series_id.",
    };
  }

  const customer = extractCustomer(data);
  let userId: string | null = customer.externalId;
  if (!userId && customer.email) {
    userId = await store.findUserIdByEmail(customer.email);
  }
  if (!userId) {
    return {
      eventId,
      type,
      status: "unmapped_user",
      kind,
      granted: false,
      message: "Could not match the order to a DramaFast user.",
    };
  }

  const claimed = await store.claimEvent(eventId, type);
  if (!claimed) {
    return {
      eventId,
      type,
      status: "duplicate_event",
      kind,
      granted: false,
      message: "Event was already processed.",
    };
  }

  const orderId = asString(data.id);
  const ref = `polar:${orderId ?? eventId}`;
  const reason = `polar:${kind}`;

  try {
    let outcome: "granted" | "duplicate";
    if (grant.seriesPass && seriesId) {
      outcome = await store.grantSeriesPass({ userId, seriesId, reason, ref });
    } else if (grant.vipDays > 0) {
      outcome = await store.grantVip({ userId, days: grant.vipDays, reason, ref });
    } else {
      outcome = await store.grantCoins({
        userId,
        paidCoins: grant.paidCoins,
        bonusCoins: grant.bonusCoins,
        reason,
        ref,
      });
    }

    await store.markEventProcessed(eventId);
    return {
      eventId,
      type,
      status: "processed",
      kind,
      granted: outcome === "granted",
      message: outcome === "granted" ? "granted" : "already granted for this order ref",
    };
  } catch (error) {
    // Let Polar retry: release the claim so the next delivery is processed.
    await store.releaseEvent(eventId).catch(() => undefined);
    throw error;
  }
}
