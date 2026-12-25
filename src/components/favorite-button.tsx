"use client";

import { useEffect, useState } from "react";
import { IconHeart, IconHeartFilled } from "@/components/icons";
import { isFavorite, subscribeStore, toggleFavorite } from "@/lib/client-store";

export function FavoriteButton({
  slug,
  className = "",
  label = "찜",
}: {
  slug: string;
  className?: string;
  label?: string;
}) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(isFavorite(slug));
    sync();
    return subscribeStore(sync);
  }, [slug]);

  return (
    <button
      type="button"
      onClick={() => setOn(toggleFavorite(slug))}
      aria-pressed={on}
      aria-label={on ? "찜 해제" : "찜하기"}
      className={className || "btn-ghost"}
    >
      {on ? <IconHeartFilled size={16} className="text-rose" /> : <IconHeart size={16} />}
      <span>{on ? "찜됨" : label}</span>
    </button>
  );
}
