"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { isAllowedCheckoutUrl } from "@/lib/checkout-url";
import type { ProductKind } from "@/lib/plans";

/**
 * CheckoutButton — POST /api/checkout { kind, seriesId? } and redirect to the
 * Polar.sh checkout URL. Guests are sent to /login first (coins must be tied
 * to a wallet user).
 */
export function CheckoutButton({
  kind,
  seriesId,
  signedIn,
  nextPath,
  children,
  className = "btn-rose w-full",
  disabled = false,
}: {
  kind: ProductKind;
  seriesId?: string;
  signedIn: boolean;
  nextPath: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setError(null);
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seriesId ? { kind, seriesId } : { kind }),
      });
      const data = (await res.json()) as { url?: string; error?: { code?: string; message?: string } };
      if (!res.ok || !data.url) {
        setError(data.error?.message ?? "결제 페이지를 열 수 없어요. 잠시 후 다시 시도해 주세요.");
        setBusy(false);
        return;
      }
      if (!isAllowedCheckoutUrl(data.url)) {
        setError("결제 페이지 주소를 확인할 수 없어요. 잠시 후 다시 시도해 주세요.");
        setBusy(false);
        return;
      }
      window.location.href = data.url;  // nextsast:ignore KR-GOV-KISA-5-02-OPEN-REDIRECT — isAllowedCheckoutUrl 로 https·polar.sh 호스트를 확인한 주소만 이동
    } catch {
      setError("네트워크 오류로 결제 페이지를 열 수 없어요.");
      setBusy(false);
    }
  }

  return (
    <span className="block">
      <button type="button" onClick={start} disabled={busy || disabled} className={className}>
        {busy ? "결제 페이지 여는 중…" : children}
      </button>
      {error && <span className="mt-1 block text-[11px] text-rose-soft">{error}</span>}
    </span>
  );
}
