import type { Metadata } from "next";
import { FeedView } from "@/components/feed-view";

export const metadata: Metadata = {
  title: "추천 피드",
  description: "세로형 숏드라마를 틱톡처럼 연속으로 넘겨 보는 추천 피드",
};

export default function ForYouPage() {
  return <FeedView />;
}
