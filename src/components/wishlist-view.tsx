"use client";

import Image from "next/image";
import Link from "next/link";
import { IconHeartFilled, IconPlay } from "@/components/icons";
import { getSeries } from "@/lib/catalog";
import {
  clearHistory,
  toggleFavorite,
  useFavorites,
  useHistory,
} from "@/lib/client-store";
import { formatDuration, timeAgo } from "@/lib/format";

export function WishlistView() {
  const favorites = useFavorites();
  const history = useHistory();

  const favSeries = favorites
    .map((slug) => getSeries(slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <main className="px-4 pb-28 pt-4">
      {/* 찜한 작품 */}
      <section>
        <div className="flex items-end justify-between">
          <h2 className="text-[17px] font-extrabold tracking-tight">
            찜한 작품 <span className="text-rose">{favSeries.length}</span>
          </h2>
          <span className="text-[11px] text-paper-muted">컬렉션</span>
        </div>

        {favSeries.length > 0 ? (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {favSeries.map((s) => (
              <div key={s.id} className="relative">
                <Link href={`/series/${s.id}`}>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-ink-700">
                    <Image src={s.cover} alt={s.title} fill sizes="150px" className="object-cover" />
                  </div>
                  <p className="mt-1.5 truncate text-[12.5px] font-semibold">{s.title}</p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavorite(s.id)}
                  aria-label={`${s.title} 찜 해제`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-rose backdrop-blur"
                >
                  <IconHeartFilled size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center">
            <p className="text-[13px] font-semibold text-paper-dim">아직 찜한 작품이 없어요</p>
            <p className="mt-1 text-[11.5px] text-paper-muted">
              플레이어의 ‘컬렉션’ 버튼을 누르면 여기에 모여요.
            </p>
            <Link href="/" className="btn-ghost mt-4 !inline-flex !py-2 !text-[12.5px]">
              발견에서 작품 보기
            </Link>
          </div>
        )}
      </section>

      {/* 시청 기록 */}
      <section className="mt-8">
        <div className="flex items-end justify-between">
          <h2 className="text-[17px] font-extrabold tracking-tight">
            시청 기록 <span className="text-rose">{history.length}</span>
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => clearHistory()}
              className="text-[11.5px] text-paper-muted underline underline-offset-4"
            >
              기록 지우기
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center">
            <p className="text-[13px] font-semibold text-paper-dim">아직 본 작품이 없어요</p>
            <p className="mt-1 text-[11.5px] text-paper-muted">1~3화는 로그인 없이도 무료로 볼 수 있어요.</p>
            <Link href="/" className="btn-rose mt-4 !inline-flex !py-2 !text-[12.5px]">
              <IconPlay size={13} /> 지금 보러 가기
            </Link>
          </div>
        ) : (
          <ul className="mt-2">
            {history.map((item) => {
              const s = getSeries(item.slug);
              if (!s) return null;
              const ep = s.episodes.find((e) => e.number === item.ep);
              return (
                <li key={`${item.slug}-${item.ep}`} className="border-b border-white/[0.05] last:border-0">
                  <Link href={`/play/${s.id}/${item.ep}`} className="flex items-center gap-3 py-3">
                    <div className="relative h-[64px] w-[48px] shrink-0 overflow-hidden rounded-lg bg-ink-700">
                      <Image src={s.cover} alt="" fill sizes="50px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-bold">{s.title}</p>
                      <p className="mt-0.5 truncate text-[11.5px] text-paper-muted">
                        {item.ep}화 {ep?.title ?? ""} · {formatDuration(item.progress)}까지 봤어요
                      </p>
                      <p className="text-[10.5px] text-paper-muted">{timeAgo(item.at)}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose/20 text-rose-soft">
                      <IconPlay size={14} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
