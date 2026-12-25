import type { Metadata } from "next";
import { SubHeader } from "@/components/sub-header";
import { WishlistView } from "@/components/wishlist-view";

export const metadata: Metadata = {
  title: "찜 · 시청기록",
  description: "찜한 작품과 최근 본 회차를 이어서 보기",
};

export default function WishlistPage() {
  return (
    <>
      <SubHeader title="찜 · 시청기록" />
      <WishlistView />
    </>
  );
}
