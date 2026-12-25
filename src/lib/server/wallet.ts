import { getSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/server/supabase-admin";
import { EMPTY_WALLET, type Wallet } from "@/lib/server/access";

export type WalletRow = {
  user_id: string;
  paid_coins: number;
  bonus_coins: number;
  vip_expires_at: string | null;
  auto_unlock: boolean;
};

export function walletFromRow(row: Partial<WalletRow> | null | undefined): Wallet {
  if (!row) return { ...EMPTY_WALLET };
  return {
    paidCoins: Number(row.paid_coins ?? 0),
    bonusCoins: Number(row.bonus_coins ?? 0),
    vipExpiresAt: row.vip_expires_at ?? null,
    autoUnlock: row.auto_unlock ?? true,
  };
}

/**
 * Wallet for a signed-in user. Returns null when the service-role client is
 * not configured (preview/local) so callers can show a setup notice.
 */
export async function getWallet(userId: string): Promise<Wallet | null> {
  if (!isSupabaseAdminConfigured()) return null;
  const admin = getSupabaseAdminClient();
  if (!admin) return null;

  const { data, error } = await admin
    .from("drama_wallets")
    .select("user_id, paid_coins, bonus_coins, vip_expires_at, auto_unlock")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.warn("[wallet] read failed:", error.message);
    return { ...EMPTY_WALLET };
  }
  return walletFromRow(data as Partial<WalletRow> | null);
}

/** Episode numbers already unlocked by this user for one series. */
export async function getUnlockedEpisodes(userId: string, seriesId: string): Promise<number[]> {
  if (!isSupabaseAdminConfigured()) return [];
  const admin = getSupabaseAdminClient();
  if (!admin) return [];

  const { data, error } = await admin
    .from("drama_unlocks")
    .select("episode_number")
    .eq("user_id", userId)
    .eq("series_id", seriesId);

  if (error) {
    console.warn("[wallet] unlock read failed:", error.message);
    return [];
  }
  return (data ?? []).map((row: { episode_number: number }) => row.episode_number);
}
