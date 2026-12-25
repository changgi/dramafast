import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Player } from "@/components/player";
import { getEpisode, getSeries } from "@/lib/catalog";
import { lockedEpisodeNumbers, resolveAccess, type AccessState } from "@/lib/server/access";
import { getCurrentUser } from "@/lib/server/supabase";
import { getUnlockedEpisodes, getWallet } from "@/lib/server/wallet";

type Params = { params: Promise<{ slug: string; ep: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, ep } = await params;
  const series = getSeries(slug);
  const episode = series ? getEpisode(series, Number(ep)) : undefined;
  if (!series || !episode) return { title: "플레이어" };
  return {
    title: `${series.title} ${episode.number}화 · ${episode.title}`,
    description: series.tagline,
    robots: { index: false, follow: true },
  };
}

export default async function PlayPage({ params }: Params) {
  const { slug, ep } = await params;
  const series = getSeries(slug);
  if (!series) notFound();

  const episodeNumber = Number(ep);
  const episode = getEpisode(series, episodeNumber);
  if (!episode) notFound();

  const user = await getCurrentUser().catch(() => null);
  const wallet = user ? await getWallet(user.id) : null;
  const unlockedNumbers = user ? await getUnlockedEpisodes(user.id, series.id) : [];

  const access: AccessState = resolveAccess({
    freeEpisodes: series.freeEpisodes,
    episodeNumber,
    wallet,
    unlockedNumbers,
  });

  const locked = lockedEpisodeNumbers({
    episodes: series.episodes,
    freeEpisodes: series.freeEpisodes,
    wallet,
    unlockedNumbers,
  });

  return (
    <Player
      series={series}
      episodeNumber={episodeNumber}
      access={access}
      wallet={wallet}
      signedIn={Boolean(user)}
      lockedNumbers={locked}
    />
  );
}
