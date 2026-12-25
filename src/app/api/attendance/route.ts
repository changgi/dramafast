import { NextResponse } from "next/server";
import { ATTENDANCE_BONUS } from "@/lib/plans";
import { getSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { getCurrentUser } from "@/lib/server/supabase";

type AttendanceResult = {
  ok?: boolean;
  code?: string;
  amount?: number;
  wallet?: { paid?: number; bonus?: number; vipExpiresAt?: string | null };
};

/** POST /api/attendance — daily 출석 체크: +5 bonus coins once per KST day. */
export async function POST() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json(
      { error: { code: "unauthenticated", message: "로그인 후 출석 체크할 수 있어요." } },
      { status: 401 },
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: { code: "wallet_not_configured", message: "Wallet storage is not configured." } },
      { status: 503 },
    );
  }

  const { data, error } = await admin.rpc("drama_claim_attendance", { p_user_id: user.id });
  if (error) {
    console.error("[attendance] rpc failed:", error.message);
    return NextResponse.json(
      { error: { code: "attendance_failed", message: "출석 체크에 실패했어요." } },
      { status: 500 },
    );
  }

  const result = (data ?? {}) as AttendanceResult;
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
      status: "granted",
      amount: result.amount ?? ATTENDANCE_BONUS,
      wallet,
    });
  }

  return NextResponse.json(
    {
      ok: false,
      error: { code: result.code ?? "already_claimed", message: "오늘 출석은 이미 완료했어요." },
      wallet,
    },
    { status: 409 },
  );
}
