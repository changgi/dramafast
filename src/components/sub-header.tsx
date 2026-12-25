import Link from "next/link";
import { IconChevronLeft } from "@/components/icons";

/** Sticky sub-page header with a back link (no client JS needed). */
export function SubHeader({ title, backHref = "/" }: { title: string; backHref?: string }) {
  return (
    <header className="safe-top sticky top-0 z-30 flex items-center gap-1 border-b border-white/[0.06] bg-ink/95 px-2 py-2 backdrop-blur-xl">
      <Link
        href={backHref}
        aria-label="뒤로"
        className="flex h-10 w-10 items-center justify-center rounded-full text-paper hover:bg-white/10"
      >
        <IconChevronLeft size={22} />
      </Link>
      <h1 className="text-[15px] font-bold tracking-tight">{title}</h1>
    </header>
  );
}
