import type { Metadata } from "next";
import Link from "next/link";
import { IconChevronLeft } from "@/components/icons";
import { LoginForm } from "@/components/login-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "로그인",
  description: "DramaFast 매직 링크 로그인",
  robots: { index: false, follow: false },
};

const CALLBACK_ERRORS: Record<string, string> = {
  supabase_not_configured: "지금은 로그인이 설정되지 않았어요. 게스트로 무료 회차를 보세요.",
  exchange_failed: "로그인 링크를 처리하지 못했어요. 다시 시도해 주세요.",
  otp_failed: "로그인 링크가 만료됐어요. 새 링크를 요청해 주세요.",
  missing_code: "로그인 링크가 올바르지 않아요. 다시 시도해 주세요.",
  callback_failed: "로그인에 실패했어요. 다시 시도해 주세요.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string; error?: string }>;
}) {
  const resolved = (await searchParams) ?? {};
  const next =
    typeof resolved.next === "string" && resolved.next.startsWith("/") && !resolved.next.startsWith("//")
      ? resolved.next
      : "/me";
  const initialError =
    typeof resolved.error === "string"
      ? (CALLBACK_ERRORS[resolved.error] ?? "로그인에 실패했어요. 다시 시도해 주세요.")
      : null;

  return (
    <main className="min-h-dvh">
      <header className="safe-top flex items-center gap-1 px-2 py-2">
        <Link
          href="/"
          aria-label="뒤로"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
        >
          <IconChevronLeft size={22} />
        </Link>
      </header>
      <div className="px-5 pt-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose">Welcome</p>
        <h1 className="mt-2 text-[30px] font-black leading-tight tracking-tight">
          로그인하고
          <br />
          이어서 보세요
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-paper-dim">
          매직 링크 한 번이면 코인 지갑, VIP, 찜한 작품과 시청 기록이 계정에 저장돼요.
        </p>
        <div className="mt-6">
          <LoginForm configured={isSupabaseConfigured()} next={next} initialError={initialError} />
        </div>
        <Link href="/" className="mt-4 block text-center text-[12.5px] text-paper-muted underline underline-offset-4">
          게스트로 둘러보기 (1~3화 무료)
        </Link>
      </div>
    </main>
  );
}
