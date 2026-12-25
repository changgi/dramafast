"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconCompass,
  IconHeart,
  IconSparkles,
  IconUser,
} from "@/components/icons";
import { useLang } from "@/components/lang-provider";
import { t, type DictKey } from "@/lib/i18n";

const TABS: { href: string; labelKey: DictKey; Icon: typeof IconCompass }[] = [
  { href: "/", labelKey: "nav.discover", Icon: IconCompass },
  { href: "/for-you", labelKey: "nav.foryou", Icon: IconSparkles },
  { href: "/wishlist", labelKey: "nav.wishlist", Icon: IconHeart },
  { href: "/me", labelKey: "nav.me", Icon: IconUser },
];

export function BottomNav() {
  const pathname = usePathname() ?? "/";
  const lang = useLang();
  if (pathname.startsWith("/play") || pathname.startsWith("/login")) return null;

  return (
    <nav
      aria-label={lang === "en" ? "Bottom tabs" : "하단 탭"}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center"
    >
      <div className="safe-bottom pointer-events-auto w-full max-w-shell border-t border-white/10 bg-[#0d0d12]/95 backdrop-blur-xl">
        <ul className="grid grid-cols-4">
          {TABS.map(({ href, labelKey, Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                    active ? "text-rose" : "text-paper-muted hover:text-paper-dim"
                  }`}
                >
                  <Icon size={22} strokeWidth={active ? 2.2 : 1.7} />
                  <span>{t(lang, labelKey)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
