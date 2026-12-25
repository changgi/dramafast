import { describe, expect, it } from "vitest";
import { signPolarWebhook, verifyPolarWebhook } from "@/lib/server/polar";

const SECRET_RAW = "polar_whs_test_secret_value_1234567890";
const SECRET_B64 = Buffer.from("some-standard-webhooks-secret-bytes").toString("base64");

describe("verifyPolarWebhook (Standard Webhooks HMAC-SHA256)", () => {
  const body = JSON.stringify({ type: "order.paid", data: { id: "ord_1" } });
  const id = "msg_123";
  const timestamp = "1766700000";

  it("accepts a correctly signed payload (plain secret)", () => {
    const signature = signPolarWebhook(body, { id, timestamp }, SECRET_RAW);
    expect(
      verifyPolarWebhook(body, { id, timestamp, signature }, SECRET_RAW, { nowSeconds: 1766700000 }),
    ).toBe(true);
  });

  it("accepts a base64-encoded secret and multiple signatures", () => {
    const signature = signPolarWebhook(body, { id, timestamp }, SECRET_B64);
    const header = `v1,bogus ${signature}`;
    expect(
      verifyPolarWebhook(body, { id, timestamp, signature: header }, SECRET_B64, {
        nowSeconds: 1766700000,
      }),
    ).toBe(true);
  });

  it("rejects a tampered body, wrong secret, stale timestamp, and missing headers", () => {
    const signature = signPolarWebhook(body, { id, timestamp }, SECRET_RAW);
    const now = 1766700000;
    expect(
      verifyPolarWebhook(body + " ", { id, timestamp, signature }, SECRET_RAW, { nowSeconds: now }),
    ).toBe(false);
    expect(
      verifyPolarWebhook(body, { id, timestamp, signature }, "other-secret", { nowSeconds: now }),
    ).toBe(false);
    expect(
      verifyPolarWebhook(body, { id, timestamp, signature }, SECRET_RAW, {
        nowSeconds: now + 301,
      }),
    ).toBe(false);
    expect(verifyPolarWebhook(body, { id: null, timestamp, signature }, SECRET_RAW)).toBe(false);
    expect(verifyPolarWebhook(body, { id, timestamp: null, signature }, SECRET_RAW)).toBe(false);
    expect(verifyPolarWebhook(body, { id, timestamp, signature: null }, SECRET_RAW)).toBe(false);
    expect(verifyPolarWebhook(body, { id, timestamp, signature }, "")).toBe(false);
  });
});
