"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  IconBell,
  IconChevronRight,
  IconCoin,
  IconCrown,
  IconDownload,
  IconHeart,
  IconLock,
} from "@/components/icons";
import { writeAutoUnlock } from "@/lib/client-store";import { daysLeft, formatNumber, isVipActive } from "@/lib/format";
import type { Wallet } from "@/lib/server/access";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const FALLBACK_WALLET: Wallet = { paidCoins: 0, bonusCoins: 0, vipExpiresAt: null, autoUnlock: true };

type MeViewProps = {
  signedIn: boolean;
  email: string | null;
  wallet: Wallet | null;
  unlockedCount: number;
  checkoutSuccess: boolean;
  checkoutKind: string | null;
};

type AttendanceResponse = {
  ok?: boolean;
  amount?: number;
  wallet?: { paidCoins: number; bonusCoins: number; vipExpiresAt: string | null } | null;
  error?: { code?: string; message?: string };
};

const KIND_LABEL: Record<string, string> = {
  coins_1099: "코인 1099 + 1099 보너스",
  coins_1299: "코인 1299 + 1599 보너스",
  vip_1w: "1주 VIP",
  vip_2w: "2주 VIP",
  vip_1m: "1월 VIP",
  vip_1y: "1년 VIP",
  series_pass: "본작 전편 바로 시청",
};

export function MeView({
  signedIn,
  email,
  wallet,
  unlockedCount,
  checkoutSuccess,
  checkoutKind,
}: MeViewProps) {
  const router = useRouter();
  const [walletState, setWalletState] = useState<Wallet>(wallet ?? FALLBACK_WALLET);
  const [autoUnlock, setAutoUnlock] = useState<boolean>(wallet?.autoUnlock ?? true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const balance = walletState.paidCoins + walletState.bonusCoins;
  const vip = isVipActive(walletState.vipExpiresAt);
  const vipDleft = daysLeft(walletState.vipExpiresAt);
  const initial = email ? email[0].toUpperCase() : "게";

  async function claimAttendance() {
    setNote(null);
    if (!signedIn) {
      router.push("/login?next=/me");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/attendance", { method: "POST" });
      const data = (await res.json()) as AttendanceResponse;
      if (data.wallet) {
        setWalletState((w) => ({
          ...w,
          paidCoins: data.wallet!.paidCoins,
          bonusCoins: data.wallet!.bonusCoins,
          vipExpiresAt: data.wallet!.vipExpiresAt,
        }));
      }
      if (res.ok && data.ok) {
        setNote(`출석 완료! 보너스 코인 +${data.amount ?? 5}개를 받았어요.`);
      } else {
        setNote(data.error?.message ?? "오늘 출석은 이미 완료했어요.");
      }
    } catch {
      setNote("출석 체크에 실패했어요. 잠시 후 다시 시도해 주세요.");
    }
    setBusy(false);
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
        // local preference still saved
      }
    }
  }

  async function signOut() {
    setSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    try {
      await supabase?.auth.signOut();
    } catch {
      // ignore
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="px-4 pb-28 pt-4">
      {/* Profile */}
      <section className="card flex items-center gap-3 p-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose to-violet text-[18px] font-black text-white">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15.5px] font-extrabold">{signedIn ? email : "게스트"}</p>
          <p className="mt-0.5 text-[11.5px] text-paper-muted">
            {signedIn ? "로그인 회원 · 지갑이 계정에 저장돼요" : "게스트 체험 중 · 1~3화는 로그인 없이 무료"}
          </p>
        </div>
        {!signedIn && (
          <Link href="/login?next=/me" className="btn-rose !rounded-full !px-3.5 !py-2 !text-[12px]">
            로그인
          </Link>
        )}
      </section>

      {checkoutSuccess && (
        <section className="mt-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4">
          <p className="text-[13.5px] font-extrabold text-emerald-300">결제가 완료됐어요!</p>
          <p className="mt-1 text-[12px] leading-relaxed text-paper-dim">
            {checkoutKind && KIND_LABEL[checkoutKind] ? `${KIND_LABEL[checkoutKind]} · ` : ""}
            코인·VIP 반영까지 보통 몇 초 걸려요. 잠시 후 잔액을 새로고침해 주세요.
          </p>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="btn-ghost mt-3 !py-2 !text-[12.5px]"
          >
            잔액 새로고침
          </button>
        </section>
      )}

      {/* Wallet */}
      <section className="mt-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[13px] font-bold">
              <IconCoin size={16} className="text-gold" /> 내 지갑
            </h2>
            <Link href="/coins" className="flex items-center gap-0.5 text-[12px] font-bold text-gold-soft">
              충전 <IconChevronRight size={13} />
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.04] p-3">
              <p className="label">유료 코인</p>
              <p className="mt-1 text-[22px] font-black leading-none text-gold-soft">
                {signedIn ? formatNumber(walletState.paidCoins) : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-3">
              <p className="label">보너스 코인</p>
              <p className="mt-1 text-[22px] font-black leading-none text-rose-soft">
                {signedIn ? formatNumber(walletState.bonusCoins) : "—"}
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-[12.5px] font-semibold">
              <IconCrown size={15} className="text-gold" /> VIP 멤버십
            </span>
            {signedIn ? (
              vip ? (
                <span className="text-[12px] font-bold text-gold-soft">
                  이용 중 · D-{vipDleft}
                </span>
              ) : (
                <Link href="/coins" className="text-[12px] font-bold text-paper-dim underline underline-offset-4">
                  미이용 · 혜택 보기
                </Link>
              )
            ) : (
              <span className="text-[12px] text-paper-muted">로그인 후 확인</span>
            )}
          </div>

          {signedIn ? (
            <button type="button" onClick={claimAttendance} disabled={busy} className="btn-gold mt-3 w-full">
              {busy ? "확인 중…" : "출석 체크 +5 보너스 코인"}
            </button>
          ) : (
            <Link href="/login?next=/me" className="btn-gold mt-3 w-full">
              로그인하고 보너스 코인 받기
            </Link>
          )}
          {note && <p className="mt-2 text-center text-[11.5px] text-paper-dim">{note}</p>}
          {signedIn && (
            <p className="mt-2 text-center text-[11px] text-paper-muted">
              잠금 해제 {unlockedCount}화 · 총 보유 {formatNumber(balance)} 코인
            </p>
          )}
        </div>
      </section>

      {/* Settings */}
      <section className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800">
        <div className="flex items-center justify-between px-4 py-3.5">
          <div>
            <p className="text-[13px] font-bold">에피소드 자동 잠금 해제</p>
            <p className="mt-0.5 text-[11px] text-paper-muted">
              다음 화가 잠겨 있으면 코인으로 자동으로 열어요
            </p>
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

        <Link href="/wishlist" className="flex items-center gap-2 border-t border-white/[0.05] px-4 py-3.5">
          <IconHeart size={16} className="text-rose" />
          <span className="flex-1 text-[13px] font-semibold">찜한 작품 · 시청 기록</span>
          <IconChevronRight size={16} className="text-paper-muted" />
        </Link>
        <Link href="/coins" className="flex items-center gap-2 border-t border-white/[0.05] px-4 py-3.5">
          <IconCrown size={16} className="text-gold" />
          <span className="flex-1 text-[13px] font-semibold">코인 충전 · VIP 패스</span>
          <IconChevronRight size={16} className="text-paper-muted" />
        </Link>
      </section>

      {/* PWA hint */}
      <section className="mt-4 card p-4">
        <p className="flex items-center gap-1.5 text-[13px] font-bold">
          <IconDownload size={16} className="text-rose-soft" /> 홈 화면에 추가
        </p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-paper-muted">
          아이폰: 사파리 하단 공유 버튼 → ‘홈 화면에 추가’
          <br />
          안드로이드: 크롬 메뉴 ⋮ → ‘앱 설치’ 또는 ‘홈 화면에 추가’
        </p>
      </section>

      {/* Guest CTA / sign out */}
      {signedIn ? (
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="btn-ghost mt-5 w-full"
        >
          {signingOut ? "로그아웃 중…" : "로그아웃"}
        </button>
      ) : (
        <section className="mt-5 rounded-2xl border border-rose/30 bg-rose/10 p-4 text-center">
          <p className="flex items-center justify-center gap-1.5 text-[13.5px] font-extrabold">
            <IconLock size={15} className="text-rose" /> 4화부터는 로그인 후 코인·VIP로
          </p>
          <Link href="/login?next=/me" className="btn-rose mt-3 w-full">
            로그인 / 회원가입
          </Link>
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-paper-muted">
            <IconBell size={13} /> 로그인하면 출석 보너스 코인도 매일 받아요
          </p>
        </section>
      )}
    </main>
  );
}
