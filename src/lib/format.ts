/** Formatting helpers shared by server and client components. */

/** $4.99 — a whole dollar price stays "5", cents keep two digits. */
export function formatUsd(price: number): string {
  if (Number.isInteger(price)) return `$${price}`;
  return `$${price.toFixed(2)}`;
}

/** 1,234 — thousands separators for coin balances. */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** 94.4 → "1:34" (mm:ss). */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Price per coin, e.g. "$0.050". */
export function perCoin(price: number, coins: number): string {
  if (coins <= 0) return "—";
  return `$${(price / coins).toFixed(3)}`;
}

/** "3일 전" style label for the watch history list. */
export function timeAgo(ts: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - ts);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "방금 전";
  if (diff < hour) return `${Math.floor(diff / minute)}분 전`;
  if (diff < day) return `${Math.floor(diff / hour)}시간 전`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}일 전`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/** Days left until an ISO timestamp (0 when already expired). */
export function daysLeft(iso: string | null, now: number = Date.now()): number {
  if (!iso) return 0;
  const end = new Date(iso).getTime();
  if (Number.isNaN(end)) return 0;
  return Math.max(0, Math.ceil((end - now) / 86_400_000));
}

export function isVipActive(iso: string | null, now: number = Date.now()): boolean {
  if (!iso) return false;
  const end = new Date(iso).getTime();
  return Number.isFinite(end) && end > now;
}
