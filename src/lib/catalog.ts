/**
 * DramaFast catalogue — the vertical (9:16) short dramas we actually own and
 * host in /public/videos. The same rows are seeded into Supabase
 * (drama_series / drama_episodes) by supabase/migrations/0001_drama_init.sql.
 */

export type SubtitleTrack = {
  lang: "ko" | "en";
  label: string;
  src: string;
};

export type Episode = {
  number: number;
  title: string;
  /** Seconds, from ffprobe. */
  duration: number;
  video: string;
  subs: SubtitleTrack[];
};

export type Series = {
  id: string;
  title: string;
  titleEn: string;
  /** One-line hook shown on the hero carousel. */
  tagline: string;
  /** 1–2 line synopsis shown on the editor ranking list. */
  shortSynopsis: string;
  synopsis: string;
  genres: string[];
  cover: string;
  poster?: string;
  totalEpisodes: number;
  /** Episodes 1..freeEpisodes stream without login. */
  freeEpisodes: number;
  /** Coins charged for one locked episode. */
  unlockCost: number;
  editorRank: number;
  isNew: boolean;
  badge?: string;
  episodes: Episode[];
};

/** FoxDramas-style genre chips (same 19 genres as the benchmark). */
export const GENRES = [
  "로맨스",
  "가족",
  "복수",
  "사극",
  "미스터리",
  "시대물",
  "판타지",
  "민국시대",
  "달콤로맨스",
  "시스템",
  "타임슬립",
  "환생",
  "도시",
  "재벌",
  "역전",
  "애증",
  "귀여운아기",
  "후궁",
] as const;

/**
 * Original vertical short-drama pilot (2026-12-26) — the flagship #1 title:
 * hero carousel slide 1 + editor ranking 1. Episodes 1–3 free, EP.04 teaser locked (30 coins / series pass / VIP).
 */
const firedToday: Series = {
  id: "fired-today",
  title: "해고당한 날, 백수 남편의 속마음이 들렸다",
  titleEn: "FIRED TODAY, I HEARD MY UNEMPLOYED HUSBAND'S MIND",
  tagline: "회장님인 건… 안 보이네?",
  shortSynopsis:
    "해고당한 날, 이혼 서류에 도장을 찍으려는 순간 — 3년 백수 남편의 속마음이 들리기 시작했다.",
  synopsis:
    "해고 통지서를 손에 쥔 날, 이혼 서류에 도장을 찍으려는 순간 한서린은 남편 강도윤의 속마음을 듣기 시작한다. “내일, 나랑 회사 가줄래?” 태산그룹 신임 회장이 3년간 백수로 위장해 온 남편이었다. 팀장 윤채원의 해고 통보, 할머니 회장의 조건, 그리고 빨간 코트의 낯선 여인과 아이까지 — 《해고당한 날, 백수 남편의 속마음이 들렸다》는 해고·이혼·속마음 청취로 시작해 ‘회장님의 아내’로 뒤집히는 세로형 숏드라마. 1~3화 무료, 4~6화는 코인·전편 패스·VIP로 유료 공개.",
  genres: ["로맨스", "미스터리", "역전"],
  cover: "/covers/fired-today.jpg",
  poster: "/covers/fired-today-poster.jpg",
  totalEpisodes: 6,
  freeEpisodes: 3,
  unlockCost: 30,
  editorRank: 1,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "해고 통지서",
      duration: 53.2,
      video: "/videos/fired-today-ep01.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep01.vtt" }],
    },
    {
      number: 2,
      title: "회장님의 아내",
      duration: 58.0,
      video: "/videos/fired-today-ep02.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep02.vtt" }],
    },
    {
      number: 3,
      title: "할머니의 조건",
      duration: 56.5,
      video: "/videos/fired-today-ep03.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep03.vtt" }],
    },
    {
      number: 4,
      title: "5살 아들이 찾아왔다",
      duration: 58.3,
      video: "/videos/fired-today-ep04.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep04.vtt" }],
    },
    {
      number: 5,
      title: "유전자 검사서의 비밀",
      duration: 58.2,
      video: "/videos/fired-today-ep05.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep05.vtt" }],
    },
    {
      number: 6,
      title: "기억이 돌아온 날",
      duration: 59.5,
      video: "/videos/fired-today-ep06.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/fired-today/ep06.vtt" }],
    },
  ],
};

/**
 * Original vertical short-drama #2 (2026-12-26) — time-slip revenge family drama:
 * hero carousel slide 2 + editor ranking 2. Episodes 1–3 free, EP.04 teaser locked (30 coins / series pass / VIP).
 */
const secretLedger: Series = {
  id: "secret-ledger",
  title: "10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다",
  titleEn: "THE DAY I RETURNED TEN YEARS, I OPENED MY HUSBAND'S SECRET LEDGER",
  tagline: "이번엔, 내가 먼저 연다",
  shortSynopsis:
    "죽기 직전 10년 전 아침으로 돌아온 아내 — 남편의 비밀 장부를 세상에서 가장 먼저 펼쳤다.",
  synopsis:
    "죽기 직전으로 돌아간 그날이 아니라, 10년 전 신혼집 아침. 윤하린은 시어머니와 남편이 돌려가며 빼앗아 간 회사 지분과 32억의 행방을, 서재 책상 서랍 속 ‘비밀 장부’에서 먼저 발견한다. 수취인은 시어머니 고영숙, 뒷장에는 남편의 내연녀 차유진의 이름까지. 전생에 끝까지 넘기지 못했던 페이지를 이번엔 가장 먼저 연 하린은 이혼 소송과 횡령·보험사기 고소를 동시에 걸고, 배신한 몫을 전부 찾아 나선다. EP.04~06 완결편에서는 사망 보험금 15억과 ‘그날’의 브레이크 공작이 드러나고, 차유진의 녹음과 함께 남편 서재혁은 살인예비·횡령·보험사기 혐의로 체포된다. 《10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다》는 회귀·복수·가족 서사의 세로형 숏드라마. 1~3화 무료, 4~6화는 코인·전편 패스·VIP로 유료 공개.",
  genres: ["타임슬립", "복수", "가족"],
  cover: "/covers/secret-ledger.jpg",
  poster: "/covers/secret-ledger-poster.jpg",
  totalEpisodes: 6,
  freeEpisodes: 3,
  unlockCost: 30,
  editorRank: 2,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "10년 전, 그 아침",
      duration: 54.2,
      video: "/videos/secret-ledger-ep01.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep01.vtt" }],
    },
    {
      number: 2,
      title: "장부의 첫 페이지",
      duration: 52.4,
      video: "/videos/secret-ledger-ep02.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep02.vtt" }],
    },
    {
      number: 3,
      title: "내 몫을 찾는 방법",
      duration: 54.5,
      video: "/videos/secret-ledger-ep03.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep03.vtt" }],
    },
    {
      number: 4,
      title: "그날, 당신은 알고 있었다",
      duration: 54.1,
      video: "/videos/secret-ledger-ep04.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep04.vtt" }],
    },
    {
      number: 5,
      title: "차유진, 세 번째 이름",
      duration: 52.4,
      video: "/videos/secret-ledger-ep05.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep05.vtt" }],
    },
    {
      number: 6,
      title: "이번엔, 내가 먼저 끝낸다",
      duration: 52.0,
      video: "/videos/secret-ledger-ep06.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/secret-ledger/ep06.vtt" }],
    },
  ],
};

/**
 * Original vertical short-drama #3 (2026-12-26; EP.04 finale 2026-12-28) — family / reversal / revenge medical drama:
 * hero carousel slide 3 + editor ranking 3. Episodes 1–3 free, EP.04 〈수술비 청구서〉 finale locked (30 coins / series pass / VIP).
 */
const nurseDirector: Series = {
  id: "nurse-director",
  title: "간호조무사라던 며느리, 알고 보니 병원 원장이었다",
  titleEn: "THE NURSE THEY SCORNED WAS THE HOSPITAL DIRECTOR",
  tagline: "메스는, 제가 들게요",
  shortSynopsis:
    "의사 집안에 간호조무사 며느리라던 그녀 — 7년 만에 밝혀진 정체는 한빛병원 신임 원장이었다.",
  synopsis:
    "결혼 3년, 시어머니 김정순은 며느리 한지수를 ‘간호조무사’라 무시하며 병원 30주년 행사에도 오지 말라고 한다. 그런데 그날 밤 쓰러진 시어머니를 살릴 집도의는, 하필 그 며느리였다. 한빛종합병원 신임 원장 한지수는 수술 동의서 앞에서 “지금은 환자로만 보겠습니다”라고 말한다. 7년간 시댁에 보낸 원장 월급 18억, 그 돈으로 산 아파트와 병원 지분 100%까지 모두 밝혀지는 순간 — 최종화 〈수술비 청구서〉에서는 3,800만 원의 수술비 청구서와 함께 7년치 월급·아파트·병원 지분이 전부 법원에 접수되고, 한지수는 “용서는 드리겠습니다. 하지만 책임은 지셔야죠”라며 7년의 담당의 역할을 끝낸다. 《간호조무사라던 며느리, 알고 보니 병원 원장이었다》는 가족·역전·복수 서사의 세로형 숏드라마. 1~3화 무료, 4화 최종화는 코인·전편 패스·VIP로 유료 공개.",
  genres: ["가족", "역전", "복수"],
  cover: "/covers/nurse-director.jpg",
  poster: "/covers/nurse-director-poster.jpg",
  totalEpisodes: 4,
  freeEpisodes: 3,
  unlockCost: 30,
  editorRank: 3,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "간호조무사 며느리",
      duration: 54.9,
      video: "/videos/nurse-director-ep01.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/nurse-director/ep01.vtt" }],
    },
    {
      number: 2,
      title: "수술실에 누운 시어머니",
      duration: 59.3,
      video: "/videos/nurse-director-ep02.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/nurse-director/ep02.vtt" }],
    },
    {
      number: 3,
      title: "수술 동의서",
      duration: 59.7,
      video: "/videos/nurse-director-ep03.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/nurse-director/ep03.vtt" }],
    },
    {
      number: 4,
      title: "수술비 청구서",
      duration: 58.6,
      video: "/videos/nurse-director-ep04.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/nurse-director/ep04.vtt" }],
    },
  ],
};

const shiningRecord: Series = {
  id: "shining-record",
  title: "그 빛나는 기록",
  titleEn: "THE SHINING CHRONICLE",
  tagline: "바람이 악보를 뒤집은 날, 내 인생의 조가 바뀌었다",
  shortSynopsis:
    "무대에서 잘릴 위기의 첼리스트와 그녀의 손을 붙잡은 프로듀서 — 440Hz의 약속으로 자기 이름의 무대를 되찾는 5부작.",
  synopsis:
    "오송역 승강장, 바람에 날린 악보 한 장. 프로듀서 송창기는 그 악보의 주인을 찾아가고, 그녀의 손끝이 이미 굳어 있다는 것을 알아챈다. 3년 전 가장 막막했던 밤, 이 멜로디 하나로 다시 살아볼 마음을 먹었던 사람이 바로 그였으니까. 첼리스트 지망생 서윤아는 빚과 부상, 그리고 회사가 거는 조건 사이에서 자기 소리를 지키려 한다. 《그 빛나는 기록》은 무대에서 밀려나기 직전의 두 사람이 '440Hz'라는 약속 하나로 서로의 손을 붙잡고, 회사가 아니라 자기 이름으로 서는 무대까지 가는 세로형 숏드라마 전 5화다.",
  genres: ["로맨스", "달콤로맨스", "음악", "성장", "역전"],
  cover: "/covers/shining-record.jpg",
  poster: "/covers/shining-record-poster.jpg",
  totalEpisodes: 5,
  freeEpisodes: 3,
  unlockCost: 30,
  editorRank: 4,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "바람에 날린 한 장",
      duration: 94.4,
      video: "/videos/ep01.mp4",
      subs: [{ lang: "en", label: "English", src: "/subs/shining-record/ep01.vtt" }],
    },
    {
      number: 2,
      title: "얼음찜질",
      duration: 94.2,
      video: "/videos/ep02.mp4",
      subs: [{ lang: "en", label: "English", src: "/subs/shining-record/ep02.vtt" }],
    },
    {
      number: 3,
      title: "네 개의 손",
      duration: 92.5,
      video: "/videos/ep03.mp4",
      subs: [{ lang: "en", label: "English", src: "/subs/shining-record/ep03.vtt" }],
    },
    {
      number: 4,
      title: "2분",
      duration: 92.8,
      video: "/videos/ep04.mp4",
      subs: [{ lang: "en", label: "English", src: "/subs/shining-record/ep04.vtt" }],
    },
    {
      number: 5,
      title: "만년필로 긋는 선",
      duration: 96.9,
      video: "/videos/ep05.mp4",
      subs: [{ lang: "en", label: "English", src: "/subs/shining-record/ep05.vtt" }],
    },
  ],
};

const firstSnow: Series = {
  id: "first-snow",
  title: "첫눈의 온도",
  titleEn: "THE TEMPERATURE OF FIRST SNOW",
  tagline: "첫눈이 내리면, 그 겨울의 온도가 다시 떠오른다",
  shortSynopsis:
    "첫눈이 오는 저녁, 한 겨울의 온도가 집으로 가는 길에 내려앉는다. 기억은 눈처럼 내려앉는 62초 스페셜.",
  synopsis:
    "첫눈이 오는 저녁, 집으로 가는 길. 창가에 내려앉은 눈처럼 기억도 조용히 쌓인다. 따뜻한 한 잔의 온도가 지금, 이 순간의 마음을 녹인다. 《첫눈의 온도》는 설담(SEOLDAM)의 겨울을 담은 62초 세로형 스페셜 숏드라마다.",
  genres: ["로맨스", "달콤로맨스"],
  cover: "/covers/first-snow.jpg",
  poster: "/covers/first-snow-poster.jpg",
  totalEpisodes: 1,
  freeEpisodes: 1,
  unlockCost: 30,
  editorRank: 5,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "첫눈이 오는 저녁",
      duration: 62,
      video: "/videos/first-snow.mp4",
      subs: [
        { lang: "ko", label: "한국어", src: "/subs/first-snow/ko.vtt" },
        { lang: "en", label: "English", src: "/subs/first-snow/en.vtt" },
      ],
    },
  ],
};

const oneMoreBowl: Series = {
  id: "one-more-bowl",
  title: "한 그릇 더",
  titleEn: "ONE MORE BOWL",
  tagline: "엄마가 남긴 마지막 질문 — “밥 먹었어요?”",
  shortSynopsis:
    "2019년 12월 20일. 엄마를 떠나보낸 딸에게 남은 건 한 통의 편지와 한 그릇의 온기였다.",
  synopsis:
    "2019년 12월 20일, 딸은 엄마의 노트를 발견한다. \"밥은 먹었니\" 묻고 싶었다는 마지막 문장. 엄마를 떠나보낸 뒤에야 읽게 된 한 통의 편지, 그리고 남겨진 한 그릇의 온기. 《한 그릇 더》는 가족의 밥상을 소재로 한 44초 세로형 티저 숏드라마다.",
  genres: ["가족", "도시"],
  cover: "/covers/one-more-bowl.jpg",
  totalEpisodes: 1,
  freeEpisodes: 1,
  unlockCost: 30,
  editorRank: 6,
  isNew: true,
  badge: "신작",
  episodes: [
    {
      number: 1,
      title: "한 그릇 더",
      duration: 44.8,
      video: "/videos/one-more-bowl.mp4",
      subs: [],
    },
  ],
};

const halmeoni: Series = {
  id: "halmeoni",
  title: "할머니의 이름",
  titleEn: "MY GRANDMOTHER'S NAME",
  tagline: "호적에 없던 이름 — 100년 만에 찾은 한 사람의 기록",
  shortSynopsis:
    "“엄마, 할머니 이름이 뭐였지?” 호적에도 기억에도 없던 이름 淑夫人李氏를 3D·VFX로 되살린 38초.",
  synopsis:
    "엄마가 조용히 묻는다. \"할머니 이름이 뭐였지?\" 호적에는 '故人'이라 적혀 있고, 가족의 기억에도 이름은 남아 있지 않다. 고문서 사이에서 되살아난 한 이름 — 淑夫人李氏. 《할머니의 이름》은 기록 속에서 지워진 사람의 이름을 3D·VFX로 되살린 세로형 숏드라마다.",
  genres: ["가족", "미스터리", "시대물"],
  cover: "/covers/halmeoni.jpg",
  totalEpisodes: 1,
  freeEpisodes: 1,
  unlockCost: 30,
  editorRank: 7,
  isNew: false,
  episodes: [
    {
      number: 1,
      title: "淑夫人李氏",
      duration: 38.6,
      video: "/videos/halmeoni.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/halmeoni/ko.vtt" }],
    },
  ],
};

const blank: Series = {
  id: "blank",
  title: "빈칸",
  titleEn: "THE BLANK",
  tagline: "1950년, 불에 탄 기록 한 장. 재 사이에서 빈칸을 읽는다.",
  shortSynopsis:
    "붓이 재를 쓸어내리고, 돋보기 너머 기록을 읽는 눈 — 무대사 단편 《빈칸》.",
  synopsis:
    "1950년, 불에 탄 기록 한 장. 붓이 재를 쓸어내리고, 물 한 방울이 종이 위에 떨어진다. 돋보기 너머, 기록을 읽는 눈. 사라진 글자를 대신해 남은 것은 빈칸 — 《빈칸 THE BLANK》은 대사 없이 기록의 상처와 복원을 그린 45초 세로형 단편이다.",
  genres: ["미스터리", "판타지", "시대물"],
  cover: "/covers/blank.jpg",
  totalEpisodes: 1,
  freeEpisodes: 1,
  unlockCost: 30,
  editorRank: 8,
  isNew: false,
  episodes: [
    {
      number: 1,
      title: "빈칸",
      duration: 45,
      video: "/videos/blank.mp4",
      subs: [{ lang: "ko", label: "한국어", src: "/subs/blank/ko.vtt" }],
    },
  ],
};

/** Editor-curated order (rank 1 first). */
export const SERIES: readonly Series[] = [
  firedToday,
  secretLedger,
  nurseDirector,
  shiningRecord,
  firstSnow,
  oneMoreBowl,
  halmeoni,
  blank,
];

export function getSeries(id: string): Series | undefined {
  return SERIES.find((s) => s.id === id);
}

export function getEpisode(series: Series, number: number): Episode | undefined {
  return series.episodes.find((e) => e.number === number);
}

export function isFreeEpisode(series: Series, number: number): boolean {
  return number >= 1 && number <= series.freeEpisodes;
}

/** Series sorted by editor rank, used for the ranking list + hero carousel. */
export function editorRanking(): Series[] {
  return [...SERIES].sort((a, b) => a.editorRank - b.editorRank);
}

export function newSeries(): Series[] {
  return editorRanking().filter((s) => s.isNew);
}

/** Popular rail: editor rank order (same set until real metrics exist). */
export function popularSeries(): Series[] {
  return editorRanking();
}

export function seriesByGenre(genre: string | null): Series[] {
  if (!genre) return editorRanking();
  return editorRanking().filter((s) => s.genres.includes(genre));
}

export function nextEpisode(series: Series, number: number): Episode | undefined {
  return series.episodes.find((e) => e.number === number + 1);
}
