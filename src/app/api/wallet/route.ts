import { NextResponse } from "next/server";
import { SERIES } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/server/supabase";
import { getUnlockedEpisodes, getWallet } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/**
 * GET /api/wallet — the signed-in viewer's coin wallet (paid + bonus), VIP
 * expiry, auto-unlock flag and unlocked episode numbers per series.
 * Guests get `{ authenticated: false }` rather than an error.
 */
export async function GET() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json({ authenticated: false, wallet: null, unlocked: {} });
  }

  const wallet = await getWallet(user.id);
  const unlocked: Record<string, number[]> = {};
  for (const series of SERIES) {
    unlocked[series.id] = await getUnlockedEpisodes(user.id, series.id);
  }

  return NextResponse.json({
    authenticated: true,
    email: user.email ?? null,
    wallet,
    unlocked,
  });
}
