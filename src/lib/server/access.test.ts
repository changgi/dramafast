import { describe, expect, it } from "vitest";
import {
  EMPTY_WALLET,
  lockedEpisodeNumbers,
  resolveAccess,
  totalCoins,
  type Wallet,
} from "@/lib/server/access";

const NOW = new Date("2026-12-26T07:00:00+09:00").getTime();
const FUTURE = new Date(NOW + 5 * 86_400_000).toISOString();
const PAST = new Date(NOW - 1000).toISOString();

const episodes = [{ number: 1 }, { number: 2 }, { number: 3 }, { number: 4 }, { number: 5 }];

describe("resolveAccess", () => {
  it("episodes 1~3 are free for anyone, including guests", () => {
    for (const n of [1, 2, 3]) {
      expect(
        resolveAccess({ freeEpisodes: 3, episodeNumber: n, wallet: null, unlockedNumbers: [], now: NOW }),
      ).toBe("free");
    }
  });

  it("episode 4 is locked for a guest and for a user without coins/unlocks", () => {
    expect(
      resolveAccess({ freeEpisodes: 3, episodeNumber: 4, wallet: null, unlockedNumbers: [], now: NOW }),
    ).toBe("locked");
    expect(
      resolveAccess({
        freeEpisodes: 3,
        episodeNumber: 4,
        wallet: { ...EMPTY_WALLET, paidCoins: 500 },
        unlockedNumbers: [],
        now: NOW,
      }),
    ).toBe("locked");
  });

  it("an unlocked episode or an active VIP pass opens a locked episode", () => {
    expect(
      resolveAccess({ freeEpisodes: 3, episodeNumber: 4, wallet: null, unlockedNumbers: [4], now: NOW }),
    ).toBe("unlocked");
    const vip: Wallet = { ...EMPTY_WALLET, vipExpiresAt: FUTURE };
    expect(
      resolveAccess({ freeEpisodes: 3, episodeNumber: 5, wallet: vip, unlockedNumbers: [], now: NOW }),
    ).toBe("vip");
    const expired: Wallet = { ...EMPTY_WALLET, vipExpiresAt: PAST };
    expect(
      resolveAccess({ freeEpisodes: 3, episodeNumber: 5, wallet: expired, unlockedNumbers: [], now: NOW }),
    ).toBe("locked");
  });

  it("lockedEpisodeNumbers lists only locked episodes", () => {
    expect(
      lockedEpisodeNumbers({ episodes, freeEpisodes: 3, wallet: null, unlockedNumbers: [], now: NOW }),
    ).toEqual([4, 5]);
    expect(
      lockedEpisodeNumbers({
        episodes,
        freeEpisodes: 3,
        wallet: null,
        unlockedNumbers: [4],
        now: NOW,
      }),
    ).toEqual([5]);
    expect(
      lockedEpisodeNumbers({
        episodes,
        freeEpisodes: 3,
        wallet: { ...EMPTY_WALLET, vipExpiresAt: FUTURE },
        unlockedNumbers: [],
        now: NOW,
      }),
    ).toEqual([]);
  });

  it("totalCoins sums the paid and bonus wallets", () => {
    expect(totalCoins({ ...EMPTY_WALLET, paidCoins: 1099, bonusCoins: 1099 })).toBe(2198);
  });
});
