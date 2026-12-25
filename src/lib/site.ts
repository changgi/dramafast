export const site = {
  name: "DramaFast",
  tagline: "세로형 숏드라마 스트리밍",
  description:
    "DramaFast — 1~3화는 무료, 4화부터는 코인 한 개로 잠금 해제. 365일 VIP 패스로 모든 세로형 숏드라마를 무제한으로.",
  locale: "ko_KR",
  author: "송창기",
  /** Live URL is filled by NEXT_PUBLIC_APP_URL in production. */
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
