import type { Metadata } from "next";
import { MeView } from "@/components/me-view";
import { SubHeader } from "@/components/sub-header";
import { SERIES } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/server/supabase";
import { getUnlockedEpisodes, getWallet } from "@/lib/server/wallet";

export const metadata: Metadata = {
  title: "내 정보",
  description: "내 코인 지갑 · VIP · 출석 체크 · 설정",
  robots: { index: false, follow: false },
};

export default async function MePage({
  searchParams,
}: {
  searchParams?: Promise<{ checkout?: string; kind?: string }>;
}) {
  const resolved = (await searchParams) ?? {};
  const checkoutSuccess = resolved.checkout === "success";
  const checkoutKind = typeof resolved.kind === "string" ? resolved.kind : null;

  const user = await getCurrentUser().catch(() => null);
  const wallet = user ? await getWallet(user.id) : null;

  let unlockedCount = 0;
  if (user) {
    for (const series of SERIES) {
      const numbers = await getUnlockedEpisodes(user.id, series.id);
      unlockedCount += numbers.length;
    }
  }

  return (
    <>
      <SubHeader title="내 정보" />
      <MeView
        key={`${wallet?.paidCoins ?? 0}:${wallet?.bonusCoins ?? 0}:${wallet?.vipExpiresAt ?? "none"}:${wallet?.autoUnlock ?? true}:${unlockedCount}:${checkoutSuccess}`}
        signedIn={Boolean(user)}
        email={user?.email ?? null}
        wallet={wallet}
        unlockedCount={unlockedCount}
        checkoutSuccess={checkoutSuccess}
        checkoutKind={checkoutKind}
      />
    </>
  );
}
