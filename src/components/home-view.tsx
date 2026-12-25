"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import {
  IconBell,
  IconChevronLeft,
  IconChevronRight,
  IconCrown,
  IconPlay,
} from "@/components/icons";
import {
  GENRES,
  editorRanking,
  newSeries,
  popularSeries,
  seriesByGenre,
  type Series,
} from "@/lib/catalog";

/* ------------------------------- Hero carousel ------------------------------ */

function HeroCarousel() {
  const slides = useMemo(() => editorRanking(), []);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [slides.length]);

  const go = (delta: number) =>
    setIndex((i) => (i + delta + slides.length) % slides.length);

  return (
    <section aria-label="추천 캐러셀" className="relative h-[62svh] max-h-[560px] min-h-[420px] overflow-hidden">
      {slides.map((s, i) => (
        <Link
          key={s.id}
          href={`/series/${s.id}`}
          aria-hidden={i !== index}
          tabIndex={i === index ? 0 : -1}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <Image
            src={s.cover}
            alt={s.title}
            fill
            priority={i === 0}
            sizes="480px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-black/30" />
          <div className="absolute inset-x-0 bottom-0 px-5 pb-10">
            <div className="flex items-center gap-2">
              {s.isNew && (
                <span className="rounded-md bg-rose px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  신작
                </span>
              )}
              <span className="text-[11px] font-semibold tracking-wide text-paper-dim">
                {s.titleEn}
              </span>
            </div>
            <h2 className="mt-1.5 text-[26px] font-black leading-tight tracking-tight">
              {s.title}
            </h2>
            <p className="mt-1.5 line-clamp-2 text-[13.5px] font-medium leading-snug text-paper-dim">
              {s.tagline}
            </p>
            <div className="mt-3.5 flex items-center gap-2">
              <span className="btn-rose !rounded-full !px-4 !py-2 !text-[13px]">
                <IconPlay size={14} /> 1화 보기
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[13px] font-semibold text-paper backdrop-blur">
                상세 보기
              </span>
            </div>
          </div>
        </Link>
      ))}

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="이전 추천"
        className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur sm:flex"
      >
        <IconChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="다음 추천"
        className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur sm:flex"
      >
        <IconChevronRight size={18} />
      </button>

      <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`${i + 1}번째 추천: ${s.title}`}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-5 bg-rose" : "w-1.5 bg-white/35"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- Series card ------------------------------- */

function SeriesCard({ series, width = "w-[132px]" }: { series: Series; width?: string }) {
  return (
    <Link href={`/series/${series.id}`} className={`${width} shrink-0`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-ink-700">
        <Image
          src={series.cover}
          alt={series.title}
          fill
          sizes="180px"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute right-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-extrabold text-white backdrop-blur">
          {series.totalEpisodes} EP
        </span>
        {series.isNew && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-rose px-1.5 py-0.5 text-[10px] font-extrabold text-white">
            신작
          </span>
        )}
      </div>
      <p className="mt-1.5 truncate text-[13px] font-semibold text-paper">{series.title}</p>
      <p className="truncate text-[11px] text-paper-muted">
        {series.genres.slice(0, 2).join(" · ")}
      </p>
    </Link>
  );
}

function Rail({ title, items }: { title: string; items: Series[] }) {
  return (
    <section className="pt-6">
      <div className="flex items-end justify-between px-4">
        <h3 className="text-[17px] font-extrabold tracking-tight">{title}</h3>
        <span className="text-[11px] text-paper-muted">전체 {items.length}편</span>
      </div>
      <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
        {items.map((s) => (
          <SeriesCard key={s.id} series={s} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------- Editor ranking ----------------------------- */

function EditorRanking() {
  const items = useMemo(() => editorRanking(), []);
  return (
    <section className="pt-8">
      <div className="flex items-center gap-2 px-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose">
          Editor&apos;s Pick
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <h3 className="mt-1 px-4 text-[20px] font-black tracking-tight">에디터 추천</h3>
      <ol className="mt-2">
        {items.map((s) => (
          <li key={s.id} className="border-b border-white/[0.05] last:border-0">
            <Link href={`/series/${s.id}`} className="flex gap-3 px-4 py-3">
              <span className="w-5 shrink-0 pt-0.5 text-center text-[22px] font-black italic leading-none text-rose">
                {s.editorRank}
              </span>
              <div className="relative h-[88px] w-[66px] shrink-0 overflow-hidden rounded-lg bg-ink-700">
                <Image src={s.cover} alt={s.title} fill sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-bold">{s.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-paper-muted">
                  {s.shortSynopsis}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {s.genres.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-paper-dim"
                    >
                      #{g}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* --------------------------------- Banners ---------------------------------- */

function CommunityBanner() {
  return (
    <section className="px-4 pt-4">
      <Link
        href="/login?next=/me"
        className="flex items-center gap-3 rounded-2xl border border-violet/30 bg-gradient-to-r from-violet/25 to-ink-800 px-4 py-3.5"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet/30 text-violet-soft">
          <IconBell size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-bold">신작 드라마 바로 알림</span>
          <span className="block truncate text-[11.5px] text-paper-muted">
            토론과 인기작 모두 공식 커뮤니티에서 · 지금 참여
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-paper">
          참여
        </span>
      </Link>
    </section>
  );
}

function VipBanner() {
  return (
    <section className="px-4 pt-8">
      <Link
        href="/coins"
        className="relative block overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-[#3a2810] via-[#241a0c] to-ink-800 px-4 py-4"
      >
        <div className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-gold/20 blur-2xl" />
        <div className="flex items-center gap-1.5 text-gold-soft">
          <IconCrown size={16} />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
            VIP Membership
          </span>
        </div>
        <p className="mt-1.5 text-[18px] font-black leading-snug">
          모든 드라마 무료 시청 · 최저가 VIP
        </p>
        <p className="mt-1 text-[12px] text-paper-dim">
          한정 혜택 · 1주부터 365일 멤버십까지, 원하는 기간만 골라서
        </p>
        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-gold px-3.5 py-1.5 text-[12px] font-extrabold text-[#241600]">
          VIP 혜택 보기 <IconChevronRight size={13} />
        </span>
      </Link>
    </section>
  );
}

/* ------------------------------ 전체 시리즈 -------------------------------- */

function AllSeries() {
  const [genre, setGenre] = useState<string | null>(null);
  const items = useMemo(() => seriesByGenre(genre), [genre]);

  return (
    <section className="pt-8">
      <div className="flex items-end justify-between px-4">
        <h3 className="text-[17px] font-extrabold tracking-tight">전체 시리즈</h3>
        <span className="text-[11px] text-paper-muted">
          {genre ? `#${genre}` : "전체"} · {items.length}편
        </span>
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        <button
          type="button"
          onClick={() => setGenre(null)}
          aria-pressed={genre === null}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
            genre === null
              ? "bg-rose text-white"
              : "border border-white/10 bg-white/[0.05] text-paper-dim hover:bg-white/10"
          }`}
        >
          All
        </button>
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenre(g)}
            aria-pressed={genre === g}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
              genre === g
                ? "bg-rose text-white"
                : "border border-white/10 bg-white/[0.05] text-paper-dim hover:bg-white/10"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-3 px-4">
          {items.map((s) => (
            <SeriesCard key={s.id} series={s} width="w-full" />
          ))}
        </div>
      ) : (
        <div className="mx-4 mt-4 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center">
          <p className="text-[13px] font-semibold text-paper-dim">
            ‘{genre}’ 장르 작품을 준비 중이에요
          </p>
          <p className="mt-1 text-[11.5px] text-paper-muted">
            다른 장르를 골라 보거나, 전체 시리즈를 둘러보세요.
          </p>
        </div>
      )}
    </section>
  );
}

/* ----------------------------------- Page ----------------------------------- */

export function HomeView() {
  return (
    <main className="pb-28">
      <AppHeader transparent />
      <HeroCarousel />
      <Rail title="신작 드라마" items={newSeries()} />
      <CommunityBanner />
      <EditorRanking />
      <Rail title="인기 드라마" items={popularSeries()} />
      <VipBanner />
      <AllSeries />
      <footer className="px-4 pb-4 pt-10 text-[11px] leading-relaxed text-paper-muted">
        DramaFast · 세로형 숏드라마 스트리밍. 1~3화 무료, 4화부터 코인 또는 VIP.
        <br />
        모든 작품은 AI 제작물이며 실존 인물과 무관합니다.
      </footer>
    </main>
  );
}
