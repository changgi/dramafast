import type { Metadata } from "next";
import { CoinsView } from "@/components/coins-view";
import { SubHeader } from "@/components/sub-header";
import { getCurrentUser } from "@/lib/server/supabase";
import { getWallet } from "@/lib/server/wallet";

export const metadata: Metadata = {
  title: "코인 충전 · VIP",
  description: "DramaFast 코인 팩과 VIP 멤버십으로 모든 회차를 무제한으로",
};

export default async function CoinsPage() {
  const user = await getCurrentUser().catch(() => null);
  const wallet = user ? await getWallet(user.id) : null;

  return (
    <>
      <SubHeader title="코인 충전 · VIP" backHref="/me" />
      <CoinsView signedIn={Boolean(user)} wallet={wallet} />
    </>
  );
}
