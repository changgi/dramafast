import { NextResponse } from "next/server";
import { z } from "zod";
import { getEpisode, getSeries } from "@/lib/catalog";
import { getSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { getCurrentUser } from "@/lib/server/supabase";

const bodySchema = z.object({
  seriesId: z.string().min(1),
  episode: z.number().int().min(1),
});

type UnlockRpcResult = {
  ok?: boolean;
  status?: string;
  code?: string;
  cost?: number;
  wallet?: { paid?: number; bonus?: number; vipExpiresAt?: string | null };
};

/**
 * POST /api/unlock — spend coins (bonus first, then paid) or an active VIP
 * pass to unlock one episode. Runs the SECURITY DEFINER RPC
 * `drama_unlock_episode`; the user can never write unlocks directly.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "요청 본문이 JSON이어야 합니다." } },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_body",
          message: "seriesId와 episode(1 이상의 정수)를 보내 주세요.",
          details: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 },
    );
  }

  const { seriesId, episode } = parsed.data;
  const series = getSeries(seriesId);
  if (!series || !getEpisode(series, episode)) {
    return NextResponse.json(
      { error: { code: "not_found", message: "그런 회차가 없습니다." } },
      { status: 404 },
    );
  }

  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json(
      {
        error: {
          code: "unauthenticated",
          message: "로그인하고 코인으로 잠금 해제하세요.",
        },
      },
      { status: 401 },
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        error: {
          code: "wallet_not_configured",
          message: "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to unlock episodes.",
        },
      },
      { status: 503 },
    );
  }

  const { data, error } = await admin.rpc("drama_unlock_episode", {
    p_user_id: user.id,
    p_series_id: seriesId,
    p_episode_number: episode,
  });

  if (error) {
    console.error("[unlock] rpc failed:", error.message);
    return NextResponse.json(
      { error: { code: "unlock_failed", message: "잠금 해제에 실패했어요. 잠시 후 다시 시도해 주세요." } },
      { status: 500 },
    );
  }

  const result = (data ?? {}) as UnlockRpcResult;
  const wallet = result.wallet
    ? {
        paidCoins: Number(result.wallet.paid ?? 0),
        bonusCoins: Number(result.wallet.bonus ?? 0),
        vipExpiresAt: result.wallet.vipExpiresAt ?? null,
      }
    : null;

  if (result.ok) {
    return NextResponse.json({
      ok: true,
      status: result.status ?? "unlocked",
      cost: result.cost ?? null,
      wallet,
    });
  }

  if (result.code === "insufficient_coins") {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "insufficient_coins", message: "잔액이 부족합니다. 충전해 주세요." },
        cost: result.cost ?? series.unlockCost,
        wallet,
      },
      { status: 402 },
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error: { code: result.code ?? "unlock_failed", message: "잠금 해제에 실패했어요." },
      wallet,
    },
    { status: 400 },
  );
}
