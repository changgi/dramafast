"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm({
  configured,
  next,
  initialError,
}: {
  configured: boolean;
  next: string;
  initialError: string | null;
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("이메일 주소를 확인해 주세요.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("지금은 로그인을 설정하고 있어요. 잠시 후 다시 시도해 주세요.");
      return;
    }
    setBusy(true);
    try {
      // Exact allow-listed redirect URL (no query string): Supabase falls back to
      // the project Site URL when the redirect does not match the allow list.
      const redirectTo = `${window.location.origin}/auth/callback`;
      try {
        document.cookie = `df_next=${encodeURIComponent(next)}; path=/; max-age=900; samesite=lax${window.location.protocol === "https:" ? "; secure" : ""}`;  // nextsast:ignore ULTRA-SESS-001 — 로그인 후 복귀 전용 보조 쿠키(세션 아님·JS 가 읽어야 해 HttpOnly 불가, Secure 는 https 에서 부여)
      } catch {
        // cookie is optional — callback falls back to /me
      }
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: redirectTo },
      });
      if (otpError) {
        setError(
          otpError.message.includes("rate")
            ? "로그인 메일을 너무 많이 보냈어요. 잠시 후 다시 시도해 주세요."
            : "로그인 메일을 보내지 못했어요. 이메일을 확인하고 다시 시도해 주세요.",
        );
        setBusy(false);
        return;
      }
      setSent(true);
    } catch {
      setError("네트워크 오류로 로그인 메일을 보내지 못했어요.");
    }
    setBusy(false);
  }

  if (!configured) {
    return (
      <div className="card p-5 text-[13px] leading-relaxed text-paper-dim">
        Supabase 환경 변수가 아직 없어 로그인을 쓸 수 없어요. 게스트로 1~3화는 그대로 무료로 볼 수 있어요.
        <Link href="/" className="mt-3 block text-center text-[13px] font-bold text-rose-soft">
          무료 회차 보러 가기 →
        </Link>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="card p-5 text-center">
        <p className="text-[15px] font-extrabold">메일함을 확인해 주세요</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-paper-dim">
          <span className="font-bold text-paper">{email.trim().toLowerCase()}</span>로 로그인 링크를 보냈어요.
          <br />
          메일의 버튼을 누르면 자동으로 로그인됩니다.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setEmail("");
          }}
          className="mt-4 text-[12px] text-paper-muted underline underline-offset-4"
        >
          다른 이메일로 다시 보내기
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <label htmlFor="email" className="label">
        이메일
      </label>
      <input
        id="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="mt-2 w-full rounded-xl border border-white/15 bg-ink-900 px-4 py-3 text-[15px] text-paper placeholder:text-paper-muted focus:border-rose focus:outline-none"
      />
      {error && <p className="mt-2 text-[12px] text-rose-soft">{error}</p>}
      <button type="submit" disabled={busy} className="btn-rose mt-3 w-full">
        {busy ? "메일 보내는 중…" : "매직 링크로 로그인"}
      </button>
      <p className="mt-3 text-center text-[11.5px] leading-relaxed text-paper-muted">
        비밀번호 없이 이메일 링크 한 번으로 로그인해요.
        <br />
        로그인하면 코인 지갑·VIP·잠금 해제가 계정에 저장돼요.
      </p>
    </form>
  );
}
