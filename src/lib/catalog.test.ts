import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  GENRES,
  SERIES,
  editorRanking,
  getEpisode,
  getSeries,
  isFreeEpisode,
  newSeries,
  nextEpisode,
  seriesByGenre,
} from "@/lib/catalog";

const PUBLIC_DIR = path.resolve(__dirname, "../../public");

function publicFile(url: string): string {
  return path.join(PUBLIC_DIR, url.replace(/^\//, ""));
}

describe("catalog data", () => {
  it("has unique series ids and editor ranks 1..N", () => {
    const ids = SERIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    const ranks = editorRanking().map((s) => s.editorRank);
    expect(ranks).toEqual(SERIES.map((_, i) => i + 1));
  });

  it("episodes are numbered 1..totalEpisodes with positive durations", () => {
    for (const s of SERIES) {
      expect(s.episodes.length).toBe(s.totalEpisodes);
      expect(s.episodes.map((e) => e.number)).toEqual(
        Array.from({ length: s.totalEpisodes }, (_, i) => i + 1),
      );
      for (const e of s.episodes) {
        expect(e.duration).toBeGreaterThan(0);
        expect(e.title.length).toBeGreaterThan(0);
      }
      expect(s.freeEpisodes).toBeGreaterThanOrEqual(0);
      expect(s.freeEpisodes).toBeLessThanOrEqual(s.totalEpisodes);
      expect(s.unlockCost).toBeGreaterThan(0);
    }
  });

  it("every video, cover and subtitle referenced by the catalogue exists in /public", () => {
    for (const s of SERIES) {
      expect(fs.existsSync(publicFile(s.cover)), `${s.cover}`).toBe(true);
      if (s.poster) expect(fs.existsSync(publicFile(s.poster)), `${s.poster}`).toBe(true);
      for (const e of s.episodes) {
        expect(fs.existsSync(publicFile(e.video)), `${e.video}`).toBe(true);
        for (const sub of e.subs) {
          expect(fs.existsSync(publicFile(sub.src)), `${sub.src}`).toBe(true);
        }
      }
    }
  });

  it("the pilot series has 1~3화 free and 4화부터 locked", () => {
    const pilot = getSeries("shining-record")!;
    expect(pilot.totalEpisodes).toBe(5);
    expect(pilot.freeEpisodes).toBe(3);
    expect(isFreeEpisode(pilot, 1)).toBe(true);
    expect(isFreeEpisode(pilot, 3)).toBe(true);
    expect(isFreeEpisode(pilot, 4)).toBe(false);
    expect(isFreeEpisode(pilot, 5)).toBe(false);
    expect(nextEpisode(pilot, 3)?.number).toBe(4);
    expect(nextEpisode(pilot, 5)).toBeUndefined();
    expect(getEpisode(pilot, 99)).toBeUndefined();
  });

  it("the flagship original (fired-today) is editor #1 with EP.01~03 free and full EP.04~06 locked", () => {
    expect(editorRanking()[0].id).toBe("fired-today");
    const flagship = getSeries("fired-today")!;
    expect(flagship.editorRank).toBe(1);
    expect(flagship.title).toBe("해고당한 날, 백수 남편의 속마음이 들렸다");
    expect(flagship.totalEpisodes).toBe(6);
    expect(flagship.freeEpisodes).toBe(3);
    expect(flagship.unlockCost).toBe(30);
    expect([1, 2, 3].every((n) => isFreeEpisode(flagship, n))).toBe(true);
    expect([4, 5, 6].every((n) => !isFreeEpisode(flagship, n))).toBe(true);
    expect(flagship.episodes.slice(3).map((e) => e.title)).toEqual([
      "5살 아들이 찾아왔다",
      "유전자 검사서의 비밀",
      "기억이 돌아온 날",
    ]);
    expect(flagship.episodes.find((e) => e.number === 4)!.duration).toBeGreaterThan(50);
  });

  it("original #2 (secret-ledger) is editor #2 — 10년 전 회귀 복수극, 1~3화 free and EP.04 teaser locked", () => {
    expect(editorRanking()[1].id).toBe("secret-ledger");
    const s2 = getSeries("secret-ledger")!;
    expect(s2.title).toBe("10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다");
    expect(s2.totalEpisodes).toBe(4);
    expect(s2.freeEpisodes).toBe(3);
    expect(s2.unlockCost).toBe(30);
    expect(s2.editorRank).toBe(2);
    expect([1, 2, 3].every((n) => isFreeEpisode(s2, n))).toBe(true);
    expect(isFreeEpisode(s2, 4)).toBe(false);
    expect(getEpisode(s2, 4)!.title).toContain("4화 예고");
    expect(seriesByGenre("타임슬립").map((x) => x.id)).toContain("secret-ledger");
    expect(seriesByGenre("복수").map((x) => x.id)).toEqual(["secret-ledger"]);
  });

  it("genre filter returns matching series and empty list for unused genres", () => {
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("fired-today");
    expect(seriesByGenre("역전").map((s) => s.id)).toContain("fired-today");
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("shining-record");
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("first-snow");
    expect(seriesByGenre("가족").map((s) => s.id)).toEqual(
      expect.arrayContaining(["one-more-bowl", "halmeoni"]),
    );
    expect(seriesByGenre("복수").map((s) => s.id)).toEqual(["secret-ledger"]);
    expect(seriesByGenre(null)).toHaveLength(SERIES.length);
    expect(GENRES).toHaveLength(18);
    expect(GENRES).toContain("달콤로맨스");
    expect(GENRES).toContain("타임슬립");
  });

  it("new releases are flagged", () => {
    expect(newSeries().map((s) => s.id)).toEqual([
      "fired-today",
      "secret-ledger",
      "shining-record",
      "first-snow",
      "one-more-bowl",
    ]);
  });
});
