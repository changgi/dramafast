import { describe, expect, it } from "vitest";
import {
  extractKind,
  extractProductIds,
  handlePolarEvent,
  type DramaPolarStore,
  type PolarEventEnvelope,
} from "@/lib/server/polar-grants";

const ENV = {
  POLAR_PRODUCT_ID_COINS_1099: "prod-coins-1099",
  POLAR_PRODUCT_ID_COINS_1299: "prod-coins-1299",
  POLAR_PRODUCT_ID_VIP_1W: "prod-vip-1w",
  POLAR_PRODUCT_ID_VIP_2W: "prod-vip-2w",
  POLAR_PRODUCT_ID_VIP_1M: "prod-vip-1m",
  POLAR_PRODUCT_ID_VIP_1Y: "prod-vip-1y",
  POLAR_PRODUCT_ID_SERIES_PASS: "prod-series-pass",
};

class MemoryStore implements DramaPolarStore {
  events = new Set<string>();
  users: Record<string, string> = { "fan@example.com": "user-1" };
  coins: Array<{ userId: string; paidCoins: number; bonusCoins: number; reason: string; ref: string }> = [];
  vips: Array<{ userId: string; days: number; reason: string; ref: string }> = [];
  passes: Array<{ userId: string; seriesId: string; reason: string; ref: string }> = [];
  released: string[] = [];
  processed: string[] = [];
  failOnGrant = false;

  async claimEvent(eventId: string) {
    if (this.events.has(eventId)) return false;
    this.events.add(eventId);
    return true;
  }
  async markEventProcessed(eventId: string) {
    this.processed.push(eventId);
  }
  async releaseEvent(eventId: string) {
    this.events.delete(eventId);
    this.released.push(eventId);
  }
  async findUserIdByEmail(email: string) {
    return this.users[email.toLowerCase()] ?? null;
  }
  async grantCoins(a: { userId: string; paidCoins: number; bonusCoins: number; reason: string; ref: string }) {
    if (this.failOnGrant) throw new Error("db down");
    if (this.coins.some((c) => c.ref === a.ref)) return "duplicate" as const;
    this.coins.push(a);
    return "granted" as const;
  }
  async grantVip(a: { userId: string; days: number; reason: string; ref: string }) {
    if (this.failOnGrant) throw new Error("db down");
    if (this.vips.some((v) => v.ref === a.ref)) return "duplicate" as const;
    this.vips.push(a);
    return "granted" as const;
  }
  async grantSeriesPass(a: { userId: string; seriesId: string; reason: string; ref: string }) {
    if (this.failOnGrant) throw new Error("db down");
    if (this.passes.some((p) => p.ref === a.ref)) return "duplicate" as const;
    this.passes.push(a);
    return "granted" as const;
  }
}

function orderPaid(productId: string, extra: Record<string, unknown> = {}): PolarEventEnvelope {
  return {
    type: "order.paid",
    data: {
      id: "ord_1",
      product_id: productId,
      metadata: { user_id: "user-1" },
      ...extra,
    },
  };
}

describe("Polar grant handler", () => {
  it("grants paid + bonus coins for a coin pack order", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_1",
      event: orderPaid("prod-coins-1099"),
      store,
      env: ENV,
    });
    expect(result.status).toBe("processed");
    expect(result.kind).toBe("coins_1099");
    expect(result.granted).toBe(true);
    expect(store.coins).toEqual([
      {
        userId: "user-1",
        paidCoins: 1099,
        bonusCoins: 1099,
        reason: "polar:coins_1099",
        ref: "polar:ord_1",
      },
    ]);
    expect(store.processed).toEqual(["evt_1"]);
  });

  it("extends VIP by the tier's days (1월 VIP → 30 days)", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_vip",
      event: orderPaid("prod-vip-1m"),
      store,
      env: ENV,
    });
    expect(result.status).toBe("processed");
    expect(store.vips).toEqual([{ userId: "user-1", days: 30, reason: "polar:vip_1m", ref: "polar:ord_1" }]);
  });

  it("unlocks the whole series for a series_pass order with metadata.series_id", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_pass",
      event: orderPaid("prod-series-pass", {
        metadata: { user_id: "user-1", series_id: "shining-record" },
      }),
      store,
      env: ENV,
    });
    expect(result.kind).toBe("series_pass");
    expect(store.passes).toEqual([
      {
        userId: "user-1",
        seriesId: "shining-record",
        reason: "polar:series_pass",
        ref: "polar:ord_1",
      },
    ]);
  });

  it("refuses a series_pass without metadata.series_id", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_pass_noseries",
      event: orderPaid("prod-series-pass"),
      store,
      env: ENV,
    });
    expect(result.status).toBe("missing_series");
    expect(store.passes).toHaveLength(0);
    expect(store.events.has("evt_pass_noseries")).toBe(false);
  });

  it("is idempotent on webhook-id: a replay is a duplicate_event", async () => {
    const store = new MemoryStore();
    const first = await handlePolarEvent({
      eventId: "evt_dup",
      event: orderPaid("prod-coins-1299"),
      store,
      env: ENV,
    });
    const second = await handlePolarEvent({
      eventId: "evt_dup",
      event: orderPaid("prod-coins-1299"),
      store,
      env: ENV,
    });
    expect(first.status).toBe("processed");
    expect(second.status).toBe("duplicate_event");
    expect(store.coins).toHaveLength(1);
  });

  it("also deduplicates on the order ref across different event ids", async () => {
    const store = new MemoryStore();
    await handlePolarEvent({ eventId: "evt_a", event: orderPaid("prod-coins-1299"), store, env: ENV });
    const second = await handlePolarEvent({
      eventId: "evt_b",
      event: orderPaid("prod-coins-1299"),
      store,
      env: ENV,
    });
    expect(second.status).toBe("processed");
    expect(second.granted).toBe(false);
    expect(store.coins).toHaveLength(1);
  });

  it("ignores unknown products and non-grant event types", async () => {
    const store = new MemoryStore();
    const unknown = await handlePolarEvent({
      eventId: "evt_unknown",
      event: orderPaid("prod-something-else"),
      store,
      env: ENV,
    });
    expect(unknown.status).toBe("ignored");

    const sub = await handlePolarEvent({
      eventId: "evt_sub",
      event: { type: "subscription.created", data: { product_id: "prod-vip-1w" } },
      store,
      env: ENV,
    });
    expect(sub.status).toBe("ignored");
    expect(store.coins).toHaveLength(0);
    expect(store.vips).toHaveLength(0);
  });

  it("falls back to metadata.kind when the product id is not mapped", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_meta",
      event: {
        type: "order.paid",
        data: { id: "ord_9", metadata: { kind: "vip_1y", user_id: "user-1" } },
      },
      store,
      env: ENV,
    });
    expect(result.kind).toBe("vip_1y");
    expect(store.vips[0].days).toBe(365);
  });

  it("resolves the user by customer.external_id or by email lookup", async () => {
    const store = new MemoryStore();
    const byExternal = await handlePolarEvent({
      eventId: "evt_ext",
      event: {
        type: "order.paid",
        data: { id: "ord_ext", product_id: "prod-vip-1w", customer: { external_id: "user-42" } },
      },
      store,
      env: ENV,
    });
    expect(byExternal.status).toBe("processed");
    expect(store.vips[0].userId).toBe("user-42");

    const byEmail = await handlePolarEvent({
      eventId: "evt_email",
      event: {
        type: "order.paid",
        data: { id: "ord_email", product_id: "prod-vip-1w", customer: { email: "FAN@example.com" } },
      },
      store,
      env: ENV,
    });
    expect(byEmail.status).toBe("processed");
    expect(store.vips[1].userId).toBe("user-1");
  });

  it("reports unmapped_user when the order matches no account", async () => {
    const store = new MemoryStore();
    const result = await handlePolarEvent({
      eventId: "evt_nouser",
      event: { type: "order.paid", data: { id: "ord_x", product_id: "prod-vip-1w", customer: { email: "nobody@example.com" } } },
      store,
      env: ENV,
    });
    expect(result.status).toBe("unmapped_user");
    expect(store.events.has("evt_nouser")).toBe(false);
  });

  it("releases the event claim when the grant fails so Polar can retry", async () => {
    const store = new MemoryStore();
    store.failOnGrant = true;
    await expect(
      handlePolarEvent({ eventId: "evt_fail", event: orderPaid("prod-coins-1099"), store, env: ENV }),
    ).rejects.toThrow("db down");
    expect(store.released).toEqual(["evt_fail"]);
    expect(store.events.has("evt_fail")).toBe(false);

    store.failOnGrant = false;
    const retry = await handlePolarEvent({
      eventId: "evt_fail",
      event: orderPaid("prod-coins-1099"),
      store,
      env: ENV,
    });
    expect(retry.status).toBe("processed");
    expect(store.coins).toHaveLength(1);
  });

  it("extractProductIds reads product_id, product.id and items[].product_id", () => {
    expect(extractProductIds({ product_id: "a" })).toEqual(["a"]);
    expect(extractProductIds({ product: { id: "b" } })).toEqual(["b"]);
    expect(extractProductIds({ items: [{ product_id: "c" }, { product: { id: "d" } }] })).toEqual(["c", "d"]);
    expect(extractKind({ product_id: "prod-vip-1w" }, ENV)).toBe("vip_1w");
  });
});
