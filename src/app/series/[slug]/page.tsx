import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutButton } from "@/components/checkout-button";
import { FavoriteButton } from "@/components/favorite-button";
import { IconCheck, IconLock, IconPlay } from "@/components/icons";
import { SubHeader } from "@/components/sub-header";
import { getSeries, SERIES, isFreeEpisode } from "@/lib/catalog";
import { formatDuration, formatNumber, isVipActive } from "@/lib/format";
import { formatKrw, SERIES_PASS } from "@/lib/plans";
import { lockedEpisodeNumbers, resolveAccess } from "@/lib/server/access";
import { getCurrentUser } from "@/lib/server/supabase";
import { getUnlockedEpisodes, getWallet } from "@/lib/server/wallet";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series) return { title: "작품 정보" };
  return {
    title: series.title,
    description: series.synopsis.slice(0, 140),
    openGraph: { title: `${series.title} · DramaFast`, description: series.tagline },
  };
}

export function generateStaticParams() {
  return SERIES.map((s) => ({ slug: s.id }));
}

export default async function SeriesPage({ params }: Params) {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series) notFound();

  const user = await getCurrentUser().catch(() => null);
  const wallet = user ? await getWallet(user.id) : null;
  const unlockedNumbers = user ? await getUnlockedEpisodes(user.id, series.id) : [];

  const locked = lockedEpisodeNumbers({
    episodes: series.episodes,
    freeEpisodes: series.freeEpisodes,
    wallet,
    unlockedNumbers,
  });
  const vip = Boolean(wallet && isVipActive(wallet.vipExpiresAt));

  return (
    <main className="pb-28">
      <SubHeader title="작품 정보" />

      {/* Poster hero */}
      <section className="relative h-[320px] w-full overflow-hidden">
        <Image
          src={series.poster ?? series.cover}
          alt={series.title}
          fill
          priority
          sizes="480px"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 px-4 pb-4">
          <div className="relative h-[112px] w-[84px] shrink-0 overflow-hidden rounded-xl border border-white/15 shadow-xl">
            <Image src={series.cover} alt="" fill sizes="90px" className="object-cover" />
          </div>
          <div className="min-w-0 pb-0.5">
            <h2 className="text-[24px] font-black leading-tight tracking-tight">{series.title}</h2>
            <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-paper-dim">
              {series.titleEn}
            </p>
            <p className="mt-1.5 text-[12px] text-paper-dim">
              총 {series.totalEpisodes}화 · 1~{series.freeEpisodes}화 무료 · 편당{" "}
              {formatNumber(series.unlockCost)}코인
            </p>
          </div>
        </div>
      </section>

      <div className="px-4 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {series.genres.map((g) => (
            <span key={g} className="chip">
              #{g}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[14px] font-semibold leading-relaxed text-paper">{series.tagline}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-paper-dim">{series.synopsis}</p>

        <div className="mt-4 flex gap-2">
          <Link href={`/play/${series.id}/1`} className="btn-rose flex-1">
            <IconPlay size={15} /> 1화 보기
          </Link>
          <FavoriteButton slug={series.id} className="btn-ghost" />
        </div>
      </div>

      {/* Series pass promo when something is locked */}
      {locked.length > 0 && (
        <section className="px-4 pt-5">
          <div className="rounded-2xl border border-rose/35 bg-gradient-to-r from-rose/20 to-ink-800 p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-rose-soft">
              단건 오퍼 · 이 작품만
            </p>
            <p className="mt-1 text-[16px] font-black">본작 전편 바로 시청</p>
            <p className="mt-0.5 text-[12px] text-paper-dim">
              잠긴 {locked.length}화를 포함한 전 {series.totalEpisodes}화를 한 번에
            </p>
            <p className="mt-2 flex items-baseline gap-2">
              <s className="text-[13px] text-paper-muted">{formatKrw(SERIES_PASS.originalKrw)}</s>
              <span className="text-[22px] font-black text-rose-soft">
                {formatKrw(SERIES_PASS.priceKrw)}
              </span>
              <span className="text-[11px] text-paper-muted">Polar ${SERIES_PASS.priceUsd.toFixed(2)}</span>
            </p>
            <CheckoutButton
              kind="series_pass"
              seriesId={series.id}
              signedIn={Boolean(user)}
              nextPath={`/series/${series.id}`}
              className="btn-rose mt-3 w-full"
            >
              전편 바로 시청하기
            </CheckoutButton>
          </div>
        </section>
      )}

      {/* Episode list */}
      <section className="pt-6">
        <div className="flex items-end justify-between px-4">
          <h3 className="text-[17px] font-extrabold tracking-tight">에피소드</h3>
          <span className="text-[11px] text-paper-muted">
            {vip
              ? "VIP 무제한 시청 중"
              : user
                ? `유료 ${wallet?.paidCoins ?? 0} + 보너스 ${wallet?.bonusCoins ?? 0} 코인`
                : "게스트 · 1~3화 무료"}
          </span>
        </div>
        <ul className="mt-2">
          {series.episodes.map((ep) => {
            const access = resolveAccess({
              freeEpisodes: series.freeEpisodes,
              episodeNumber: ep.number,
              wallet,
              unlockedNumbers,
            });
            return (
              <li key={ep.number} className="border-b border-white/[0.05] last:border-0">
                <Link href={`/play/${series.id}/${ep.number}`} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-8 shrink-0 text-center text-[15px] font-extrabold text-paper-dim">
                    {ep.number}화
                  </span>
                  <div className="relative h-[52px] w-[39px] shrink-0 overflow-hidden rounded-md bg-ink-700">
                    <Image src={series.cover} alt="" fill sizes="44px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold">{ep.title}</p>
                    <p className="mt-0.5 text-[11px] text-paper-muted">
                      {formatDuration(ep.duration)}
                      {isFreeEpisode(series, ep.number) ? " · 무료" : ""}
                    </p>
                  </div>
                  {access === "locked" ? (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/[0.07] px-2.5 py-1 text-[11px] font-bold text-paper-dim">
                      <IconLock size={13} /> {series.unlockCost} 코인
                    </span>
                  ) : access === "free" ? (
                    <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-paper-dim">
                      무료
                    </span>
                  ) : (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-rose/20 px-2.5 py-1 text-[11px] font-bold text-rose-soft">
                      <IconCheck size={13} /> 시청 가능
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
