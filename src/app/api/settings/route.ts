import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { getCurrentUser } from "@/lib/server/supabase";

const bodySchema = z.object({ autoUnlock: z.boolean() });

/** POST /api/settings — persist the "에피소드 자동 잠금 해제" toggle for a user. */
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
      { error: { code: "invalid_body", message: "autoUnlock(boolean)을 보내 주세요." } },
      { status: 400 },
    );
  }

  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json(
      { error: { code: "unauthenticated", message: "로그인 후 설정을 저장할 수 있어요." } },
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

  const { error } = await admin.rpc("drama_set_auto_unlock", {
    p_user_id: user.id,
    p_enabled: parsed.data.autoUnlock,
  });
  if (error) {
    console.error("[settings] rpc failed:", error.message);
    return NextResponse.json(
      { error: { code: "settings_failed", message: "설정을 저장하지 못했어요." } },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, autoUnlock: parsed.data.autoUnlock });
}
