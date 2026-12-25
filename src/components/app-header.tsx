"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconCoin } from "@/components/icons";
import { useLang } from "@/components/lang-provider";
import { t } from "@/lib/i18n";

type WalletResponse = {
  authenticated: boolean;
  wallet?: { paidCoins: number; bonusCoins: number; vipExpiresAt: string | null; autoUnlock: boolean };
};

/** Logo + live coin pill (fetches /api/wallet on the client). */
export function AppHeader({ transparent = false }: { transparent?: boolean }) {
  const lang = useLang();
  const [coins, setCoins] = useState<number | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/wallet", { cache: "no-store" })
      .then((r) => r.json() as Promise<WalletResponse>)
      .then((data) => {
        if (!alive) return;
        setSignedIn(Boolean(data.authenticated));
        if (data.authenticated && data.wallet) {
          setCoins(data.wallet.paidCoins + data.wallet.bonusCoins);
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <header
      className={`safe-top z-30 flex items-center justify-between px-4 py-3 ${
        transparent
          ? "absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent"
          : "sticky top-0 border-b border-white/[0.06] bg-ink/95 backdrop-blur-xl"
      }`}
    >
      <Link href="/" className="flex items-center gap-1.5" aria-label="DramaFast 홈">
        <span className="inline-block h-5 w-1.5 rounded-full bg-gradient-to-b from-rose to-gold" />
        <span className="text-[19px] font-black tracking-tight text-paper">
          Drama<span className="text-rose">Fast</span>
        </span>
      </Link>

      <Link
        href="/coins"
        className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold-soft"
        aria-label="코인 지갑 열기"
      >
        <IconCoin size={15} />
        {signedIn === false ? (
          <span>{t(lang, "header.login")}</span>
        ) : coins === null ? (
          <span className="opacity-60">···</span>
        ) : (
          <span>{coins.toLocaleString("ko-KR")}</span>
        )}
      </Link>
    </header>
  );
}
