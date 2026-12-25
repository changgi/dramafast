import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose">404</p>
      <h1 className="mt-2 text-2xl font-black">그 화면을 찾을 수 없어요</h1>
      <p className="mt-2 text-sm text-paper-muted">
        주소가 바뀌었거나 작품이 내려갔을 수 있어요.
      </p>
      <Link href="/" className="btn-rose mt-6">
        발견으로 돌아가기
      </Link>
    </main>
  );
}
