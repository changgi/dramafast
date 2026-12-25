import { isVipActive } from "@/lib/format";

export type Wallet = {
  paidCoins: number;
  bonusCoins: number;
  vipExpiresAt: string | null;
  autoUnlock: boolean;
};

export const EMPTY_WALLET: Wallet = {
  paidCoins: 0,
  bonusCoins: 0,
  vipExpiresAt: null,
  autoUnlock: true,
};

export function totalCoins(wallet: Wallet): number {
  return wallet.paidCoins + wallet.bonusCoins;
}

export type AccessState = "free" | "vip" | "unlocked" | "locked";

/**
 * Whether a viewer may stream episode `episodeNumber` of a series.
 *   free     — episode ≤ series.freeEpisodes (anyone, no login)
 *   vip      — active VIP pass
 *   unlocked — user already spent coins / a series pass on this episode
 *   locked   — paywall
 */
export function resolveAccess(args: {
  freeEpisodes: number;
  episodeNumber: number;
  wallet: Wallet | null;
  unlockedNumbers: readonly number[];
  now?: number;
}): AccessState {
  const { freeEpisodes, episodeNumber, wallet, unlockedNumbers } = args;
  if (episodeNumber >= 1 && episodeNumber <= freeEpisodes) return "free";
  if (wallet && isVipActive(wallet.vipExpiresAt, args.now)) return "vip";
  if (unlockedNumbers.includes(episodeNumber)) return "unlocked";
  return "locked";
}

/** Episodes still locked for this viewer (used for auto-next + episode sheet). */
export function lockedEpisodeNumbers(args: {
  episodes: readonly { number: number }[];
  freeEpisodes: number;
  wallet: Wallet | null;
  unlockedNumbers: readonly number[];
  now?: number;
}): number[] {
  return args.episodes
    .map((e) => e.number)
    .filter(
      (n) =>
        resolveAccess({
          freeEpisodes: args.freeEpisodes,
          episodeNumber: n,
          wallet: args.wallet,
          unlockedNumbers: args.unlockedNumbers,
          now: args.now,
        }) === "locked",
    );
}
