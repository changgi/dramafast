/**
 * Minimal ko/en UI dictionary for the DramaFast chrome (discovery home, bottom
 * tabs, player + paywall). Drama titles, synopses and taglines stay in Korean
 * because they are the original works. English exists for the English blog /
 * press captures (`?lang=en` sets the `df_lang` cookie).
 */

export type Lang = "ko" | "en";

export const LANG_COOKIE = "df_lang";

export function parseLang(value: string | null | undefined): Lang {
  return value === "en" ? "en" : "ko";
}

const ko = {
  "nav.discover": "발견",
  "nav.foryou": "추천",
  "nav.wishlist": "찜",
  "nav.me": "내 정보",
  "header.login": "로그인",
  "common.new": "신작",
  "common.free": "무료",
  "home.newReleases": "신작 드라마",
  "home.titles": "전체 {n}편",
  "home.editorTitle": "에디터 추천",
  "home.communityTitle": "신작 드라마 바로 알림",
  "home.communitySub": "토론과 인기작 모두 공식 커뮤니티에서 · 지금 참여",
  "home.communityJoin": "참여",
  "home.vipTitle": "모든 드라마 무료 시청 · 최저가 VIP",
  "home.vipSub": "한정 혜택 · 1주부터 365일 멤버십까지, 원하는 기간만 골라서",
  "home.vipCta": "VIP 혜택 보기",
  "home.trending": "인기 드라마",
  "home.allSeries": "전체 시리즈",
  "home.allCount": "전체 · {n}편",
  "home.count": "{n}편",
  "home.comingSoonTitle": "‘{g}’ 장르 작품을 준비 중이에요",
  "home.comingSoonSub": "다른 장르를 골라 보거나, 전체 시리즈를 둘러보세요.",
  "home.footer1": "DramaFast · 세로형 숏드라마 스트리밍. 1~3화 무료, 4화부터 코인 또는 VIP.",
  "home.footer2": "모든 작품은 AI 제작물이며 실존 인물과 무관합니다.",
  "hero.watchEp1": "1화 보기",
  "hero.details": "상세 보기",
  "player.epShort": "{n}화",
  "player.tapForSound": "탭하여 소리 켜기",
  "player.subs": "자막",
  "player.collection": "컬렉션",
  "player.episodes": "에피소드",
  "player.episodesTitle": "에피소드 · {n}화",
  "player.playing": "재생 중",
  "player.theEnd": "마지막 화까지 다 봤어요!",
  "player.watchAgain": "다시 보기",
  "player.moreDramas": "다른 드라마 보러 가기",
  "player.savedOn": "컬렉션에 담았어요",
  "player.savedOff": "컬렉션에서 뺐어요",
  "player.lockedTitle": "{n}화는 잠겨 있어요",
  "player.lockedSub": "{title} · {n}화 {epTitle}",
  "player.lockedCta": "잠금 해제 옵션 보기",
  "player.backToSeries": "작품 정보로 돌아가기",
  "player.exitTitle": "가기 전에 한 편 더?",
  "player.exitSub": "지금 많이 보는 작품이에요",
  "player.keepWatching": "계속 보기",
  "player.playNow": "지금 재생",
  "player.leave": "그만 보고 나가기",
  "paywall.insufficient": "잔액이 부족합니다. 충전해 주세요",
  "paywall.meta": "{title} · {n}화 · 편당 {cost}코인",
  "paywall.myWallet": "내 지갑",
  "paywall.walletLine": "유료 {paid} + 보너스 {bonus} = {total} 코인",
  "paywall.vipOn": " · VIP ✓",
  "paywall.unlock": "코인 {n}개로 잠금 해제",
  "paywall.unlocking": "잠금 해제 중…",
  "paywall.topupHint": "아래 충전 상품을 고르면 바로 시청할 수 있어요.",
  "paywall.loginUnlock": "로그인하고 잠금 해제",
  "paywall.guestFree": "게스트는 1~{n}화만 무료예요.",
  "paywall.seriesPass": "본작 전편 바로 시청",
  "paywall.seriesPassSub": "잠긴 회차 포함 전 {n}화 즉시 열림",
  "paywall.vipHeader": "VIP · 모든 드라마 무제한",
  "paywall.coinsHeader": "코인 충전",
  "paywall.autoUnlock": "에피소드 자동 잠금 해제",
  "paywall.autoUnlockSub": "다음 화가 잠겨 있으면 코인으로 자동으로 열어요",
  "paywall.note":
    "결제는 Polar.sh 안전결제로 진행돼요. 가격 표시는 원화(KRW) 기준이며, 실제 청구는 Polar의 USD 금액으로 이뤄집니다. 디지털 상품은 지급 후 환불이 제한될 수 있어요.",
  "paywall.coinCount": "유료 {paid} + 보너스 {bonus} 코인",
  "paywall.fail": "잠금 해제에 실패했어요. 잠시 후 다시 시도해 주세요.",
  "paywall.checkoutFail": "결제 페이지를 열 수 없어요.",
  "paywall.network": "네트워크 오류로 결제 페이지를 열 수 없어요.",
  "paywall.needLogin": "로그인 후 구매할 수 있어요.",
  "paywall.episode": "화",
  "paywall.unlockBusy": "잠금 해제 중…",
} as const;

export type DictKey = keyof typeof ko;

const en: Record<DictKey, string> = {
  "nav.discover": "Discover",
  "nav.foryou": "For You",
  "nav.wishlist": "Saved",
  "nav.me": "Profile",
  "header.login": "Log in",
  "common.new": "NEW",
  "common.free": "Free",
  "home.newReleases": "New Releases",
  "home.titles": "{n} titles",
  "home.editorTitle": "Editor's Picks",
  "home.communityTitle": "New drama alerts",
  "home.communitySub": "Discussions and fan favorites in the official community · Join now",
  "home.communityJoin": "Join",
  "home.vipTitle": "Unlimited access to every drama · best-value VIP",
  "home.vipSub": "Limited offer · pick any pass from 1 week to 365 days",
  "home.vipCta": "See VIP plans",
  "home.trending": "Trending Now",
  "home.allSeries": "All Series",
  "home.allCount": "All · {n} titles",
  "home.count": "{n} titles",
  "home.comingSoonTitle": "“{g}” titles are coming soon",
  "home.comingSoonSub": "Try another genre or browse all series.",
  "home.footer1": "DramaFast · vertical short-drama streaming. Episodes 1–3 free, from episode 4 with coins or VIP.",
  "home.footer2": "All titles are AI-produced and unrelated to any real person.",
  "hero.watchEp1": "Watch Ep. 1",
  "hero.details": "Details",
  "player.epShort": "Ep. {n}",
  "player.tapForSound": "Tap for sound",
  "player.subs": "CC",
  "player.collection": "Save",
  "player.episodes": "Episodes",
  "player.episodesTitle": "Episodes · {n}",
  "player.playing": "Now playing",
  "player.theEnd": "You finished the last episode!",
  "player.watchAgain": "Watch again",
  "player.moreDramas": "Browse more dramas",
  "player.savedOn": "Saved to your collection",
  "player.savedOff": "Removed from your collection",
  "player.lockedTitle": "Episode {n} is locked",
  "player.lockedSub": "{title} · Ep. {n} {epTitle}",
  "player.lockedCta": "See unlock options",
  "player.backToSeries": "Back to series",
  "player.exitTitle": "One more before you go?",
  "player.exitSub": "Currently trending on DramaFast",
  "player.keepWatching": "Keep watching",
  "player.playNow": "Play now",
  "player.leave": "Back to series",
  "paywall.insufficient": "Not enough coins. Please top up.",
  "paywall.meta": "{title} · Ep. {n} · {cost} coins per episode",
  "paywall.myWallet": "My wallet",
  "paywall.walletLine": "Paid {paid} + bonus {bonus} = {total} coins",
  "paywall.vipOn": " · VIP ✓",
  "paywall.unlock": "Unlock for {n} coins",
  "paywall.unlocking": "Unlocking…",
  "paywall.topupHint": "Pick a top-up below to watch right away.",
  "paywall.loginUnlock": "Log in to unlock",
  "paywall.guestFree": "Guests can watch episodes 1–{n} free.",
  "paywall.seriesPass": "Watch the full series",
  "paywall.seriesPassSub": "All {n} episodes unlocked instantly",
  "paywall.vipHeader": "VIP · Unlimited access to every drama",
  "paywall.coinsHeader": "Top up coins",
  "paywall.autoUnlock": "Auto-unlock next episode",
  "paywall.autoUnlockSub": "Spend coins automatically when the next episode is locked",
  "paywall.note":
    "Checkout is secured by Polar.sh. Prices are shown in KRW reference; you are charged in USD by Polar. Digital goods may be non-refundable once delivered.",
  "paywall.coinCount": "Paid {paid} + bonus {bonus} coins",
  "paywall.fail": "Could not unlock this episode. Please try again.",
  "paywall.checkoutFail": "Could not open the checkout page.",
  "paywall.network": "Network error — could not open the checkout page.",
  "paywall.needLogin": "Log in to purchase.",
  "paywall.episode": "Ep.",
  "paywall.unlockBusy": "Unlocking…",
};

const DICTS: Record<Lang, Record<DictKey, string>> = { ko, en };

/** t("ko", "home.titles", { n: 3 }) → "전체 3편" */
export function t(lang: Lang, key: DictKey, vars?: Record<string, string | number>): string {
  let out: string = DICTS[lang][key] ?? ko[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replaceAll(`{${k}}`, String(v));
    }
  }
  return out;
}

/** English labels for the 18 FoxDramas genre chips (Korean stays on the data). */
export const GENRE_EN: Record<string, string> = {
  로맨스: "Romance",
  가족: "Family",
  복수: "Revenge",
  사극: "Historical",
  미스터리: "Mystery",
  시대물: "Period",
  판타지: "Fantasy",
  민국시대: "Republican Era",
  달콤로맨스: "Sweet Romance",
  시스템: "System",
  타임슬립: "Time Slip",
  환생: "Reincarnation",
  도시: "City",
  재벌: "Chaebol",
  역전: "Comeback",
  애증: "Love-Hate",
  귀여운아기: "Cute Baby",
  후궁: "Concubine",
  음악: "Music",
  성장: "Coming-of-age",
  겨울: "Winter",
  드라마: "Drama",
};

export function genreLabel(lang: Lang, genre: string): string {
  if (lang === "ko") return genre;
  return GENRE_EN[genre] ?? genre;
}

const TIER_EN: Record<string, string> = {
  vip_1w: "VIP 1 Week",
  vip_2w: "VIP 2 Weeks",
  vip_1m: "VIP 1 Month",
  vip_1y: "VIP 1 Year",
};

const TIER_BADGE_EN: Record<string, string> = {
  최저가: "Best Value",
  인기: "Popular",
  "최고 혜택": "Best Deal",
};

export function tierName(lang: Lang, kind: string, koName: string): string {
  return lang === "en" ? (TIER_EN[kind] ?? koName) : koName;
}

export function badgeLabel(lang: Lang, badge: string): string {
  return lang === "en" ? (TIER_BADGE_EN[badge] ?? badge) : badge;
}
