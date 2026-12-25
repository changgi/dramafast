"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconPlay, IconVolume, IconVolumeOff } from "@/components/icons";
import { editorRanking, type Series } from "@/lib/catalog";

function FeedSlide({
  series,
  soundOn,
  onToggleSound,
  active,
  onActive,
}: {
  series: Series;
  soundOn: boolean;
  onToggleSound: () => void;
  active: boolean;
  onActive: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const slideRef = useRef<HTMLDivElement | null>(null);
  const episode = series.episodes[0];

  useEffect(() => {
    const el = slideRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) onActive();
        }
      },
      { threshold: [0.6] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onActive]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [active]);

  return (
    <div ref={slideRef} className="relative h-dvh w-full shrink-0 snap-start snap-always overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={episode.video}
        poster={series.cover}
        muted={!soundOn || !active}
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
        onClick={onToggleSound}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />

      <div className="absolute inset-x-0 bottom-0 px-5 pb-28">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-rose px-1.5 py-0.5 text-[10px] font-extrabold text-white">
            {episode.number}화 미리보기
          </span>
          <span className="text-[11px] font-semibold text-paper-dim">
            {series.totalEpisodes}화 · {series.genres[0]}
          </span>
        </div>
        <h2 className="mt-2 text-[26px] font-black leading-tight tracking-tight">{series.title}</h2>
        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-snug text-paper-dim">{series.tagline}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {series.genres.slice(0, 3).map((g) => (
            <span key={g} className="rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-medium text-paper-dim">
              #{g}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Link href={`/play/${series.id}/1`} className="btn-rose !rounded-full !px-5 !py-2.5 !text-[14px]">
            <IconPlay size={15} /> 1화부터 보기
          </Link>
          <Link
            href={`/series/${series.id}`}
            className="rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-[13px] font-semibold text-paper backdrop-blur"
          >
            작품 정보
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleSound}
        aria-label={soundOn ? "음소거" : "소리 켜기"}
        className="absolute right-4 top-[72px] flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-2 text-[12px] font-bold backdrop-blur"
      >
        {soundOn ? <IconVolume size={16} /> : <IconVolumeOff size={16} />}
        {soundOn ? "소리 켜짐" : "탭하여 소리 켜기"}
      </button>
    </div>
  );
}

export function FeedView() {
  const slides = useMemo(() => editorRanking(), []);
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  return (
    <main className="relative bg-black">
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 pb-2 pt-3">
        <span className="text-[17px] font-black tracking-tight">
          추천 <span className="text-rose">피드</span>
        </span>
        <span className="pointer-events-auto rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-paper-dim backdrop-blur">
          {activeIndex + 1} / {slides.length}
        </span>
      </header>

      <div className="no-scrollbar h-dvh snap-y snap-mandatory overflow-y-scroll">
        {slides.map((series, i) => (
          <FeedSlide
            key={series.id}
            series={series}
            active={i === activeIndex}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn((s) => !s)}
            onActive={() => setActiveIndex(i)}
          />
        ))}
      </div>
    </main>
  );
}
