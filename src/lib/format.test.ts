import { describe, expect, it } from "vitest";
import {
  daysLeft,
  formatDuration,
  formatNumber,
  formatUsd,
  isVipActive,
  perCoin,
  timeAgo,
} from "@/lib/format";

describe("format helpers", () => {
  it("formatUsd keeps whole dollars clean and cents at two digits", () => {
    expect(formatUsd(49)).toBe("$49");
    expect(formatUsd(4.99)).toBe("$4.99");
    expect(formatUsd(249.99)).toBe("$249.99");
  });

  it("formatNumber adds thousands separators", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(1099)).toBe("1,099");
    expect(formatNumber(2198.4)).toBe("2,198");
  });

  it("formatDuration renders mm:ss", () => {
    expect(formatDuration(94.4)).toBe("1:34");
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(62)).toBe("1:02");
    expect(formatDuration(-5)).toBe("0:00");
  });

  it("perCoin formats a 3-decimal unit price", () => {
    expect(perCoin(27.99, 2198)).toBe("$0.013");
    expect(perCoin(10, 0)).toBe("—");
  });

  it("timeAgo labels recent timestamps in Korean", () => {
    const now = new Date("2026-12-26T07:00:00+09:00").getTime();
    expect(timeAgo(now - 30_000, now)).toBe("방금 전");
    expect(timeAgo(now - 5 * 60_000, now)).toBe("5분 전");
    expect(timeAgo(now - 3 * 3600_000, now)).toBe("3시간 전");
    expect(timeAgo(now - 2 * 86_400_000, now)).toBe("2일 전");
    expect(timeAgo(now - 20 * 86_400_000, now)).toMatch(/월 \d+일$/);
  });

  it("daysLeft and isVipActive agree on expiry", () => {
    const now = new Date("2026-12-26T07:00:00+09:00").getTime();
    const inFuture = new Date(now + 3.2 * 86_400_000).toISOString();
    const inPast = new Date(now - 1000).toISOString();
    expect(daysLeft(inFuture, now)).toBe(4);
    expect(daysLeft(inPast, now)).toBe(0);
    expect(daysLeft(null, now)).toBe(0);
    expect(isVipActive(inFuture, now)).toBe(true);
    expect(isVipActive(inPast, now)).toBe(false);
    expect(isVipActive(null, now)).toBe(false);
  });
});
