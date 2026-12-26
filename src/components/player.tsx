"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconCaptions,
  IconChevronLeft,
  IconCoin,
  IconCrown,
  IconHeart,
  IconHeartFilled,
  IconList,
  IconLock,
  IconPause,
  IconPlay,
  IconVolume,
  IconVolumeOff,
  IconX,
} from "@/components/icons";
import {
  recordHistory,
  toggleFavorite,
  useFavorites,
  useStoredFlag,
  writeAutoUnlock,
  writeSubsOn,
} from "@/lib/client-store";
import { useLang } from "@/components/lang-provider";
import { isAllowedCheckoutUrl } from "@/lib/checkout-url";
import { badgeLabel, t, tierName } from "@/lib/i18n";
import { editorRanking, type Series } from "@/lib/catalog";
import { formatDuration, formatNumber, isVipActive } from "@/lib/format";
import {
  COIN_PACKS,
  SERIES_PASS,
  VIP_TIERS,
  formatKrw,
  type ProductKind,
} from "@/lib/plans";
import type { AccessState, Wallet } from "@/lib/server/access";
import { cueAt, parseVtt, type Cue } from "@/lib/subtitles";

const SPEEDS = [1, 1.5, 2] as const;

type PlayerProps = {
  series: Series;
  episodeNumber: number;
  access: AccessState;
  wallet: Wallet | null;
  signedIn: boolean;
  lockedNumbers: number[];
};

type CheckoutResponse = { url?: string; error?: { code?: string; message?: string } };
type UnlockResponse = {
  ok?: boolean;
  status?: string;
  cost?: number | null;
  wallet?: { paidCoins: number; bonusCoins: number; vipExpiresAt: string | null } | null;
  error?: { code?: string; message?: string };
};

const FALLBACK_WALLET: Wallet = { paidCoins: 0, bonusCoins: 0, vipExpiresAt: null, autoUnlock: true };

export function Player({ series, episodeNumber, access, wallet, signedIn, lockedNumbers }: PlayerProps) {
  const router = useRouter();
  const lang = useLang();
  const episode = series.episodes.find((e) => e.number === episodeNumber)!;
  const nextEp = series.episodes.find((e) => e.number === episodeNumber + 1) ?? null;

  const [accessState, setAccessState] = useState<AccessState>(access);
  const [locked, setLocked] = useState<number[]>(lockedNumbers);
  const [walletState, setWalletState] = useState<Wallet>(wallet ?? FALLBACK_WALLET);

  const [muted, setMuted] = useState(true);
  const [speedIndex, setSpeedIndex] = useState(0);
  const subsOn = useStoredFlag("subs");
  const [cued, setCued] = useState<{ src: string; cues: Cue[] } | null>(null);
  const [time, setTime] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);

  const [autoUnlock, setAutoUnlock] = useState<boolean>(wallet?.autoUnlock ?? true);
  const favorites = useFavorites();
  const favorite = favorites.includes(series.id);
  const [toast, setToast] = useState<string | null>(null);

  const [episodeSheetOpen, setEpisodeSheetOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(access === "locked");
  const [paywallEpisode, setPaywallEpisode] = useState<number | null>(access === "locked" ? episodeNumber : null);
  const [payBusy, setPayBusy] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isLockedNow = accessState === "locked";
  const speed = SPEEDS[speedIndex];
  const balanced = walletState.paidCoins + walletState.bonusCoins;
  const vip = isVipActive(walletState.vipExpiresAt);

  /* -------------------------------- captions -------------------------------- */

  const track = episode.subs[0] ?? null;
  useEffect(() => {
    if (!track || !subsOn) return;
    const controller = new AbortController();
    fetch(track.src, { signal: controller.signal })
      .then((r) => (r.ok ? r.text() : ""))
      .then((text) => {
        if (text) setCued({ src: track.src, cues: parseVtt(text) });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [track, subsOn]);

  const cues = subsOn && track && cued?.src === track.src ? cued.cues : [];
  const cueText = subsOn && cues.length > 0 ? cueAt(cues, time)?.text ?? null : null;

  /* --------------------------------- video ---------------------------------- */

  useEffect(() => {
    const video = videoRef.current;
    if (video) video.playbackRate = speed;
  }, [speed, isLockedNow]);

  // Record watch history on enter.
  useEffect(() => {
    if (isLockedNow) return;
    recordHistory(series.id, episodeNumber, 0);
  }, [series.id, episodeNumber, isLockedNow]);

  function handleTimeUpdate(video: HTMLVideoElement) {
    setTime(video.currentTime);
    if (video.currentTime - lastSavedRef.current >= 5) {
      lastSavedRef.current = video.currentTime;
      recordHistory(series.id, episodeNumber, video.currentTime);
    }
  }

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  }

  function handleVideoTap() {
    if (muted) {
      setMuted(false);
      return;
    }
    togglePlay();
  }

  function applyWalletFrom(next: UnlockResponse["wallet"] | undefined) {
    if (!next) return;
    setWalletState((w) => ({
      ...w,
      paidCoins: next.paidCoins,
      bonusCoins: next.bonusCoins,
      vipExpiresAt: next.vipExpiresAt,
    }));
  }

  async function unlockEpisode(target: number): Promise<{ ok: boolean; code?: string }> {
    if (!signedIn) return { ok: false, code: "unauthenticated" };
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seriesId: series.id, episode: target }),
      });
      const data = (await res.json()) as UnlockResponse;
      applyWalletFrom(data.wallet ?? null);
      if (res.ok && data.ok) {
        setLocked((prev) => prev.filter((n) => n !== target));
        if (target === episodeNumber) {
          setAccessState(data.status === "vip" ? "vip" : "unlocked");
          setPaywallOpen(false);
        }
        return { ok: true };
      }
      return { ok: false, code: data.error?.code ?? "failed" };
    } catch {
      return { ok: false, code: "network" };
    }
  }

  async function handleUnlockCurrent() {
    setUnlockBusy(true);
    setPayError(null);
    const result = await unlockEpisode(paywallEpisode ?? episodeNumber);
    setUnlockBusy(false);
    if (!result.ok) {
      if (result.code === "insufficient_coins") {
        // Wallets were refreshed; the modal now shows the 충전 offers.
      } else if (result.code === "unauthenticated") {
        router.push(`/login?next=${encodeURIComponent(`/play/${series.id}/${episodeNumber}`)}`);
      } else {
        setPayError(t(lang, "paywall.fail"));
      }
    }
  }

  async function handleEnded() {
    if (nextEp && !locked.includes(nextEp.number)) {
      router.push(`/play/${series.id}/${nextEp.number}`);
      return;
    }
    if (nextEp && autoUnlock && signedIn && balanced >= series.unlockCost) {
      const result = await unlockEpisode(nextEp.number);
      if (result.ok) {
        router.push(`/play/${series.id}/${nextEp.number}`);
        return;
      }
      setPaywallEpisode(nextEp.number);
      setPaywallOpen(true);
      return;
    }
    if (nextEp) {
      setPaywallEpisode(nextEp.number);
      setPaywallOpen(true);
      return;
    }
    setEnded(true);
  }

  async function toggleAutoUnlock() {
    const next = !autoUnlock;
    setAutoUnlock(next);
    writeAutoUnlock(next);
    if (signedIn) {
      try {
        await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ autoUnlock: next }),
        });
      } catch {
        // preference still saved locally
      }
    }
  }

  function toggleSubs() {
    writeSubsOn(!subsOn);
  }

  function toggleFav() {
    const next = toggleFavorite(series.id);
    showToast(next ? t(lang, "player.savedOn") : t(lang, "player.savedOff"));
  }

  async function startCheckout(kind: ProductKind, seriesId?: string) {
    setPayError(null);
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(`/play/${series.id}/${episodeNumber}`)}`);
      return;
    }
    setPayBusy(kind);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seriesId ? { kind, seriesId } : { kind }),
      });
      const data = (await res.json()) as CheckoutResponse;
      if (res.ok && data.url) {
        if (!isAllowedCheckoutUrl(data.url)) {
          setPayError(t(lang, "paywall.checkoutFail"));
          setPayBusy(null);
          return;
        }
        window.location.href = data.url;  // nextsast:ignore KR-GOV-KISA-5-02-OPEN-REDIRECT — isAllowedCheckoutUrl 로 https·polar.sh 호스트를 확인한 주소만 이동
        return;
      }
      setPayError(data.error?.message ?? t(lang, "paywall.checkoutFail"));
      setPayBusy(null);
    } catch {
      setPayError(t(lang, "paywall.network"));
      setPayBusy(null);
    }
  }

  // Recommendation for the exit-guard modal: next editor pick that isn't this one.
  const recommendation = useMemo(() => {
    const ranked = editorRanking();
    const index = ranked.findIndex((s) => s.id === series.id);
    return ranked[(index + 1) % ranked.length] ?? ranked[0];
  }, [series.id]);

  const targetEpisode = paywallEpisode ?? episodeNumber;
  const targetLocked = paywallEpisode ? locked.includes(paywallEpisode) : isLockedNow;
  const enoughForTarget = signedIn && balanced >= series.unlockCost;

  return (
    <main className="relative min-h-dvh w-full select-none bg-black text-paper">
      {/* ---------------------------- stage ---------------------------- */}
      {isLockedNow ? (
        <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden">
          <Image
            src={series.cover}
            alt=""
            fill
            priority
            sizes="480px"
            className="scale-110 object-cover opacity-25 blur-xl"
          />
          <div className="relative z-10 flex flex-col items-center px-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-rose">
              <IconLock size={26} />
            </span>
            <h1 className="mt-4 text-[22px] font-black">{t(lang, "player.lockedTitle", { n: episodeNumber })}</h1>
            <p className="mt-1 text-[13px] text-paper-dim">
              {t(lang, "player.lockedSub", { title: series.title, n: episodeNumber, epTitle: episode.title })}
            </p>
            <button type="button" onClick={() => setPaywallOpen(true)} className="btn-rose mt-5 w-56">
              {t(lang, "player.lockedCta")}
            </button>
            <Link href={`/series/${series.id}`} className="mt-3 text-[12px] text-paper-muted underline underline-offset-4">
              {t(lang, "player.backToSeries")}
            </Link>
          </div>
        </div>
      ) : (
        <div className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-black">
          <video
            ref={videoRef}
            key={episode.number}
            src={episode.video}
            poster={series.cover}
            playsInline
            autoPlay
            muted={muted}
            preload="auto"
            className="h-full w-full object-contain"
            onTimeUpdate={(e) => handleTimeUpdate(e.currentTarget)}
            onEnded={handleEnded}
            onPause={() => setPaused(true)}
            onPlay={() => setPaused(false)}
            onClick={handleVideoTap}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black via-black/55 to-transparent" />

          {/* paused hint */}
          {paused && !ended && (
            <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white/90">
              <IconPause size={24} />
            </span>
          )}
        </div>
      )}

      {/* ---------------------------- top bar ---------------------------- */}
      <div className="safe-top absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-3 pb-2 pt-2">
        <button
          type="button"
          onClick={() => setExitOpen(true)}
          aria-label={`${t(lang, "player.epShort", { n: episodeNumber })} · back`}
          className="flex items-center gap-0.5 rounded-full bg-black/45 py-1.5 pl-1 pr-3 text-[13px] font-bold backdrop-blur"
        >
          <IconChevronLeft size={18} />
          {t(lang, "player.epShort", { n: episodeNumber })}
        </button>
        <span className="min-w-0 flex-1 truncate text-center text-[12px] font-medium text-paper-dim">
          {series.title}
        </span>
        <button
          type="button"
          onClick={() => setSpeedIndex((i) => (i + 1) % SPEEDS.length)}
          aria-label={`배속 ${speed}x · 누르면 변경`}
          className="rounded-full bg-black/45 px-2.5 py-1.5 text-[12px] font-extrabold tabular-nums backdrop-blur"
        >
          {speed.toFixed(speed % 1 === 0 ? 0 : 1)}x
        </button>
      </div>

      {/* sound chip */}
      {!isLockedNow && muted && (
        <button
          type="button"
          onClick={() => setMuted(false)}
          className="absolute left-1/2 top-[64px] z-20 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 text-[12px] font-bold text-white backdrop-blur"
        >
          <IconVolumeOff size={14} /> {t(lang, "player.tapForSound")}
        </button>
      )}

      {/* caption — 70% down the video (bottom 30%) */}
      {!isLockedNow && cueText && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[30%] z-10 px-6 text-center">
          <p className="caption-shadow mx-auto max-w-[420px] whitespace-pre-line text-[21px] font-extrabold leading-snug text-white">
            {cueText}
          </p>
        </div>
      )}

      {/* ---------------------- bottom meta + actions ---------------------- */}
      {!isLockedNow && (
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[17px] font-black leading-tight tracking-tight">{series.title}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {series.genres.slice(0, 3).map((g) => (
                  <span key={g} className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-paper-dim">
                    {g}
                  </span>
                ))}
                <span className="text-[10.5px] text-paper-muted">
                  {t(lang, "player.epShort", { n: episodeNumber })} · {episode.title} · {formatDuration(episode.duration)}
                </span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-paper-dim">
                {series.shortSynopsis}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSubs}
                aria-pressed={subsOn}
                aria-label="자막 표시"
                disabled={!track}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold backdrop-blur disabled:opacity-40 ${
                  subsOn ? "bg-white/20 text-white" : "bg-black/45 text-paper-dim"
                }`}
              >
                <IconCaptions size={15} /> {t(lang, "player.subs")}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={!muted}
                aria-label={muted ? "소리 켜기" : "음소거"}
                className="flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1.5 text-[11px] font-bold text-paper-dim backdrop-blur"
              >
                {muted ? <IconVolumeOff size={15} /> : <IconVolume size={15} />}
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={paused ? "재생" : "일시정지"}
                className="flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1.5 text-[11px] font-bold text-paper-dim backdrop-blur"
              >
                {paused ? <IconPlay size={15} /> : <IconPause size={15} />}
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFav}
                aria-pressed={favorite}
                className="flex items-center gap-1 rounded-full bg-black/55 px-3 py-2 text-[12px] font-bold backdrop-blur"
              >
                {favorite ? <IconHeartFilled size={15} className="text-rose" /> : <IconHeart size={15} />}
                {t(lang, "player.collection")}
              </button>
              <button
                type="button"
                onClick={() => setEpisodeSheetOpen(true)}
                className="flex items-center gap-1 rounded-full bg-black/55 px-3 py-2 text-[12px] font-bold backdrop-blur"
              >
                <IconList size={15} />
                {t(lang, "player.episodes")}
              </button>
            </div>
          </div>

          {/* progress bar */}
          <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full bg-rose transition-[width] duration-300"
              style={{ width: `${Math.min(100, (time / Math.max(episode.duration, 1)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* summary when the last episode ends */}
      {ended && !isLockedNow && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 px-6 text-center backdrop-blur">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-rose">The End</p>
          <h2 className="mt-2 text-[22px] font-black">{series.title}</h2>
          <p className="mt-1 text-[13px] text-paper-dim">{t(lang, "player.theEnd")}</p>
          <div className="mt-5 flex w-full max-w-[280px] flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setEnded(false);
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  void videoRef.current.play();
                }
              }}
              className="btn-ghost"
            >
              {t(lang, "player.watchAgain")}
            </button>
            <Link href="/" className="btn-rose">
              {t(lang, "player.moreDramas")}
            </Link>
          </div>
        </div>
      )}

      {toast && (
        <div className="absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-black/80 px-4 py-2.5 text-[13px] font-bold backdrop-blur animate-fade-in">
          {toast}
        </div>
      )}

      {/* ------------------------- episode sheet ------------------------- */}
      {episodeSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={() => setEpisodeSheetOpen(false)}>
          <div
            className="animate-slide-up max-h-[70dvh] w-full max-w-shell overflow-y-auto rounded-t-3xl border-t border-white/10 bg-ink-800 p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-black">
                {t(lang, "player.episodesTitle", { n: series.totalEpisodes })}
              </h2>
              <button type="button" onClick={() => setEpisodeSheetOpen(false)} aria-label="닫기" className="p-1 text-paper-muted">
                <IconX size={20} />
              </button>
            </div>
            <ul className="mt-2">
              {series.episodes.map((ep) => {
                const isCurrent = ep.number === episodeNumber;
                const isLocked = locked.includes(ep.number);
                return (
                  <li key={ep.number} className="border-b border-white/[0.05] last:border-0">
                    <Link
                      href={`/play/${series.id}/${ep.number}`}
                      onClick={() => setEpisodeSheetOpen(false)}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <span className={`w-8 text-center text-[13px] font-extrabold ${isCurrent ? "text-rose" : "text-paper-dim"}`}>
                        {t(lang, "player.epShort", { n: ep.number })}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-bold">{ep.title}</span>
                        <span className="block text-[11px] text-paper-muted">{formatDuration(ep.duration)}</span>
                      </span>
                      {isLocked ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-paper-muted">
                          <IconLock size={13} /> {formatNumber(series.unlockCost)} {lang === "en" ? "coins" : "코인"}
                        </span>
                      ) : isCurrent ? (
                        <span className="rounded-full bg-rose/25 px-2 py-0.5 text-[10px] font-bold text-rose-soft">{t(lang, "player.playing")}</span>
                      ) : (
                        <IconPlay size={14} className="text-paper-muted" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* ----------------------- exit-guard modal ----------------------- */}
      {exitOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={() => setExitOpen(false)}>
          <div
            className="animate-slide-up w-full max-w-shell rounded-t-3xl border-t border-white/10 bg-ink-800 p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] font-black">{t(lang, "player.exitTitle")}</h2>
              <button type="button" onClick={() => setExitOpen(false)} aria-label="닫기" className="p-1 text-paper-muted">
                <IconX size={20} />
              </button>
            </div>
            <p className="mt-1 text-[12px] text-paper-muted">{t(lang, "player.exitSub")}</p>
            {recommendation && (
              <div className="mt-3 flex gap-3">
                <div className="relative h-[118px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-ink-700">
                  <Image src={recommendation.cover} alt={recommendation.title} fill sizes="90px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-extrabold leading-tight">{recommendation.title}</p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-paper-dim">
                    {recommendation.tagline}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {recommendation.genres.slice(0, 2).map((g) => (
                      <span key={g} className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-paper-dim">
                        #{g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setExitOpen(false)} className="btn-ghost flex-1">
                {t(lang, "player.keepWatching")}
              </button>
              <Link href={`/play/${recommendation.id}/1`} className="btn-rose flex-1">
                <IconPlay size={14} /> {t(lang, "player.playNow")}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/series/${series.id}`)}
              className="mt-2 w-full py-2 text-center text-[12px] text-paper-muted underline underline-offset-4"
            >
              {t(lang, "player.leave")}
            </button>
          </div>
        </div>
      )}

      {/* ------------------------- paywall modal ------------------------- */}
      {paywallOpen && targetLocked && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
          onClick={() => {
            setPaywallOpen(false);
            setPayError(null);
          }}
        >
          <div
            className="animate-slide-up max-h-[92dvh] w-full max-w-shell overflow-y-auto rounded-t-3xl border-t border-white/10 bg-ink-800 px-5 pb-8 pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose/20 text-rose">
                  <IconLock size={16} />
                </span>
                <div>
                  <h2 className="text-[17px] font-black leading-tight">
                    {!signedIn
                      ? t(lang, "player.lockedTitle", { n: targetEpisode })
                      : enoughForTarget
                        ? t(lang, "player.lockedTitle", { n: targetEpisode })
                        : t(lang, "paywall.insufficient")}
                  </h2>
                  <p className="text-[11.5px] text-paper-muted">
                    {t(lang, "paywall.meta", { title: series.title, n: targetEpisode, cost: formatNumber(series.unlockCost) })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaywallOpen(false)}
                aria-label="닫기"
                className="p-1 text-paper-muted"
              >
                <IconX size={20} />
              </button>
            </div>

            {signedIn ? (
              <div className="mt-3">
                <div className="flex items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2 text-[12px]">
                  <span className="text-paper-dim">{t(lang, "paywall.myWallet")}</span>
                  <span className="font-bold">
                    {t(lang, "paywall.walletLine", {
                      paid: formatNumber(walletState.paidCoins),
                      bonus: formatNumber(walletState.bonusCoins),
                      total: formatNumber(balanced),
                    })}
                    {vip ? t(lang, "paywall.vipOn") : ""}
                  </span>
                </div>
                {enoughForTarget ? (
                  <button
                    type="button"
                    onClick={handleUnlockCurrent}
                    disabled={unlockBusy}
                    className="btn-rose mt-2 w-full"
                  >
                    <IconCoin size={16} />
                    {unlockBusy ? t(lang, "paywall.unlocking") : t(lang, "paywall.unlock", { n: formatNumber(series.unlockCost) })}
                  </button>
                ) : (
                  <p className="mt-2 text-center text-[11.5px] text-paper-muted">
                    {t(lang, "paywall.topupHint")}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-3">
                <Link
                  href={`/login?next=${encodeURIComponent(`/play/${series.id}/${episodeNumber}`)}`}
                  className="btn-rose w-full"
                >
                  {t(lang, "paywall.loginUnlock")}
                </Link>
                <p className="mt-1.5 text-center text-[11px] text-paper-muted">
                  {t(lang, "paywall.guestFree", { n: series.freeEpisodes })}
                </p>
              </div>
            )}

            {payError && <p className="mt-2 text-[11.5px] text-rose-soft">{payError}</p>}

            {/* single-item offer — 본작 전편 */}
            <button
              type="button"
              onClick={() => startCheckout("series_pass", series.id)}
              disabled={payBusy !== null}
              className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl border border-rose/45 bg-gradient-to-r from-rose/20 to-rose/[0.06] px-4 py-3 text-left disabled:opacity-60"
            >
              <span className="min-w-0">
                <span className="block text-[14px] font-black">{t(lang, "paywall.seriesPass")}</span>
                <span className="block text-[11px] text-paper-dim">
                  {t(lang, "paywall.seriesPassSub", { n: series.totalEpisodes })}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <s className="block text-[11px] text-paper-muted">{formatKrw(SERIES_PASS.originalKrw)}</s>
                <span className="block text-[18px] font-black leading-tight text-rose-soft">
                  {formatKrw(SERIES_PASS.priceKrw)}
                </span>
                <span className="block text-[10px] text-paper-muted">Polar ${SERIES_PASS.priceUsd.toFixed(2)}</span>
              </span>
            </button>

            {/* VIP tiers */}
            <div className="mt-4 flex items-center gap-1.5 text-gold-soft">
              <IconCrown size={14} />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
                {t(lang, "paywall.vipHeader")}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {VIP_TIERS.map((tier) => (
                <button
                  key={tier.kind}
                  type="button"
                  disabled={payBusy !== null}
                  onClick={() => startCheckout(tier.kind)}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition-colors hover:border-gold/40 disabled:opacity-60"
                >
                  <span className="flex items-center gap-1 text-[12.5px] font-bold">
                    {tierName(lang, tier.kind, tier.name)}
                    {tier.badge && (
                      <span className="rounded bg-gold px-1 py-px text-[9px] font-extrabold text-[#241600]">
                        {badgeLabel(lang, tier.badge)}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-[14.5px] font-extrabold text-gold-soft">
                    {formatKrw(tier.priceKrw)}
                  </span>
                  <span className="block text-[10px] text-paper-muted">Polar ${tier.priceUsd.toFixed(2)}</span>
                </button>
              ))}
            </div>

            {/* coin packs */}
            <div className="label mt-4">{t(lang, "paywall.coinsHeader")}</div>
            <div className="mt-2 space-y-2">
              {COIN_PACKS.map((pack) => (
                <button
                  key={pack.kind}
                  type="button"
                  disabled={payBusy !== null}
                  onClick={() => startCheckout(pack.kind)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition-colors hover:border-rose/40 disabled:opacity-60"
                >
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold">
                      {lang === "en"
                        ? `${formatNumber(pack.paidCoins)} Coins + ${formatNumber(pack.bonusCoins)} Bonus`
                        : `${formatNumber(pack.paidCoins)}코인 + ${formatNumber(pack.bonusCoins)} 보너스`}{" "}
                      <span className="text-gold-soft">(+{pack.bonusPercent}%)</span>
                    </span>
                    <span className="block text-[10.5px] text-paper-muted">
                      {t(lang, "paywall.coinCount", { paid: formatNumber(pack.paidCoins), bonus: formatNumber(pack.bonusCoins) })}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[14px] font-extrabold">{formatKrw(pack.priceKrw)}</span>
                    <span className="block text-[10px] text-paper-muted">Polar ${pack.priceUsd.toFixed(2)}</span>
                  </span>
                </button>
              ))}
            </div>

            {/* auto-unlock toggle */}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
              <div>
                <p className="text-[12.5px] font-semibold">{t(lang, "paywall.autoUnlock")}</p>
                <p className="text-[10.5px] text-paper-muted">{t(lang, "paywall.autoUnlockSub")}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoUnlock}
                aria-label="에피소드 자동 잠금 해제"
                onClick={toggleAutoUnlock}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  autoUnlock ? "bg-rose" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                    autoUnlock ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            <p className="mt-3 text-[10.5px] leading-relaxed text-paper-muted">{t(lang, "paywall.note")}</p>
          </div>
        </div>
      )}
    </main>
  );
}
