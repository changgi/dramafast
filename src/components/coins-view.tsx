"use client";

import Link from "next/link";
import { CheckoutButton } from "@/components/checkout-button";
import { IconCoin, IconCrown } from "@/components/icons";
import { formatNumber, isVipActive, daysLeft } from "@/lib/format";
import { COIN_PACKS, VIP_TIERS, formatKrw } from "@/lib/plans";
import type { Wallet } from "@/lib/server/access";

export function CoinsView({ signedIn, wallet }: { signedIn: boolean; wallet: Wallet | null }) {
  const vip = wallet ? isVipActive(wallet.vipExpiresAt) : false;

  return (
    <main className="px-4 pb-28 pt-4">
      <h2 className="text-[22px] font-black tracking-tight">코인 충전 · VIP</h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-paper-dim">
        4화부터 잠긴 회차는 편당 30코인, 또는 VIP·본작 전편 패스로 바로 여세요.
      </p>

      {/* Wallet summary */}
      <section className="card mt-4 flex items-center justify-between p-4">
        <div>
          <p className="label">내 지갑</p>
          {signedIn ? (
            <>
              <p className="mt-1 text-[20px] font-black">
                {formatNumber((wallet?.paidCoins ?? 0) + (wallet?.bonusCoins ?? 0))}
                <span className="ml-1 text-[12px] font-semibold text-paper-muted">코인</span>
              </p>
              <p className="mt-0.5 text-[11px] text-paper-muted">
                유료 {formatNumber(wallet?.paidCoins ?? 0)} + 보너스 {formatNumber(wallet?.bonusCoins ?? 0)}
                {vip ? ` · VIP D-${daysLeft(wallet?.vipExpiresAt ?? null)}` : ""}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-[15px] font-extrabold">로그인이 필요해요</p>
              <p className="mt-0.5 text-[11px] text-paper-muted">코인과 VIP는 계정 지갑에 저장돼요.</p>
            </>
          )}
        </div>
        {!signedIn && (
          <Link href="/login?next=/coins" className="btn-rose !rounded-full !px-4 !py-2 !text-[12.5px]">
            로그인
          </Link>
        )}
      </section>

      {/* VIP tiers */}
      <section className="mt-6">
        <div className="flex items-center gap-1.5 text-gold-soft">
          <IconCrown size={16} />
          <h3 className="text-[16px] font-extrabold tracking-tight">VIP 멤버십</h3>
        </div>
        <p className="mt-0.5 text-[11.5px] text-paper-muted">모든 드라마 무제한 · 원하는 기간만 골라서</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {VIP_TIERS.map((tier) => (
            <div
              key={tier.kind}
              className={`flex flex-col rounded-2xl border p-3 ${
                tier.badge ? "border-gold/45 bg-gradient-to-b from-gold/15 to-ink-800" : "border-white/10 bg-ink-800"
              }`}
            >
              <div className="flex items-center gap-1">
                <span className="text-[13px] font-bold">{tier.name}</span>
                {tier.badge && (
                  <span className="rounded bg-gold px-1 py-px text-[9px] font-extrabold text-[#241600]">
                    {tier.badge}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[19px] font-black leading-none text-gold-soft">
                {formatKrw(tier.priceKrw)}
              </p>
              <p className="mt-0.5 text-[10.5px] text-paper-muted">
                Polar ${tier.priceUsd.toFixed(2)} · {tier.days}일
              </p>
              <CheckoutButton
                kind={tier.kind}
                signedIn={signedIn}
                nextPath="/coins"
                className="btn-gold mt-2.5 w-full !py-2 !text-[12.5px]"
              >
                {tier.name} 시작
              </CheckoutButton>
            </div>
          ))}
        </div>
      </section>

      {/* Coin packs */}
      <section className="mt-6">
        <div className="flex items-center gap-1.5 text-rose-soft">
          <IconCoin size={16} />
          <h3 className="text-[16px] font-extrabold tracking-tight">코인 충전</h3>
        </div>
        <p className="mt-0.5 text-[11.5px] text-paper-muted">
          유료 코인 + 보너스 코인 이중 지갑 · 보너스 코인부터 먼저 차감돼요
        </p>
        <div className="mt-3 space-y-2">
          {COIN_PACKS.map((pack) => (
            <div key={pack.kind} className="rounded-2xl border border-white/10 bg-ink-800 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold">
                    {formatNumber(pack.paidCoins)}코인 + {formatNumber(pack.bonusCoins)} 보너스{" "}
                    <span className="text-gold-soft">(+{pack.bonusPercent}%)</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-paper-muted">
                    유료 {formatNumber(pack.paidCoins)} + 보너스 {formatNumber(pack.bonusCoins)} · 편당 30코인 기준{" "}
                    {Math.floor((pack.paidCoins + pack.bonusCoins) / 30)}화
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[17px] font-black leading-none">{formatKrw(pack.priceKrw)}</p>
                  <p className="mt-0.5 text-[10.5px] text-paper-muted">Polar ${pack.priceUsd.toFixed(2)}</p>
                </div>
              </div>
              <CheckoutButton
                kind={pack.kind}
                signedIn={signedIn}
                nextPath="/coins"
                className="btn-rose mt-3 w-full !py-2.5 !text-[13px]"
              >
                {pack.name} 충전
              </CheckoutButton>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-6 text-[11px] leading-relaxed text-paper-muted">
        · 결제는 Polar.sh 안전결제로 진행돼요. 표시 가격은 원화(KRW) 참고 기준이며, 실제 청구는 Polar의 USD 금액으로
        이뤄집니다.
        <br />
        · 코인·VIP는 결제 완료 후 자동으로 지갑에 반영돼요(보통 몇 초 이내).
        <br />
        · 디지털 상품 특성상 지급이 시작된 뒤에는 환불이 제한될 수 있어요.
      </p>
    </main>
  );
}
