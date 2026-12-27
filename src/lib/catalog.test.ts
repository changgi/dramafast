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

  it("original #2 (secret-ledger) is editor #2 — 10년 전 회귀 복수극, 1~3화 free and full EP.04~06 locked", () => {
    expect(editorRanking()[1].id).toBe("secret-ledger");
    const s2 = getSeries("secret-ledger")!;
    expect(s2.title).toBe("10년 전으로 돌아온 날, 남편의 비밀 장부를 열었다");
    expect(s2.totalEpisodes).toBe(6);
    expect(s2.freeEpisodes).toBe(3);
    expect(s2.unlockCost).toBe(30);
    expect(s2.editorRank).toBe(2);
    expect([1, 2, 3].every((n) => isFreeEpisode(s2, n))).toBe(true);
    expect([4, 5, 6].every((n) => !isFreeEpisode(s2, n))).toBe(true);
    expect(s2.episodes.slice(3).map((e) => e.title)).toEqual([
      "그날, 당신은 알고 있었다",
      "차유진, 세 번째 이름",
      "이번엔, 내가 먼저 끝낸다",
    ]);
    expect(s2.episodes.slice(3).every((e) => e.duration > 50)).toBe(true);
    expect(seriesByGenre("타임슬립").map((x) => x.id)).toContain("secret-ledger");
    expect(seriesByGenre("복수").map((x) => x.id)).toEqual(["secret-ledger", "nurse-director"]);
  });

  it("original #3 (nurse-director) is editor #3 — 병원 원장 며느리 역전극, 1~3화 free and EP.04 〈수술비 청구서〉 finale locked", () => {
    expect(editorRanking()[2].id).toBe("nurse-director");
    const s3 = getSeries("nurse-director")!;
    expect(s3.title).toBe("간호조무사라던 며느리, 알고 보니 병원 원장이었다");
    expect(s3.totalEpisodes).toBe(4);
    expect(s3.freeEpisodes).toBe(3);
    expect(s3.unlockCost).toBe(30);
    expect(s3.editorRank).toBe(3);
    expect(s3.isNew).toBe(true);
    expect(s3.badge).toBe("신작");
    expect([1, 2, 3].every((n) => isFreeEpisode(s3, n))).toBe(true);
    expect(isFreeEpisode(s3, 4)).toBe(false);
    const finale = getEpisode(s3, 4)!;
    expect(finale.title).toBe("수술비 청구서");
    expect(finale.title).not.toContain("예고");
    expect(finale.duration).toBeGreaterThan(50);
    expect(finale.video).toBe("/videos/nurse-director-ep04.mp4");
    expect(finale.subs[0].src).toBe("/subs/nurse-director/ep04.vtt");
    expect(s3.episodes[0].duration).toBeGreaterThan(50);
    expect(s3.episodes[2].duration).toBeGreaterThan(50);
    expect(seriesByGenre("가족").map((x) => x.id)).toContain("nurse-director");
    expect(seriesByGenre("역전").map((x) => x.id)).toEqual(["fired-today", "nurse-director", "shining-record"]);
  });

  it("genre filter returns matching series and empty list for unused genres", () => {
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("fired-today");
    expect(seriesByGenre("역전").map((s) => s.id)).toContain("fired-today");
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("shining-record");
    expect(seriesByGenre("로맨스").map((s) => s.id)).toContain("first-snow");
    expect(seriesByGenre("가족").map((s) => s.id)).toEqual(
      expect.arrayContaining(["one-more-bowl", "halmeoni"]),
    );
    expect(seriesByGenre("복수").map((s) => s.id)).toEqual(["secret-ledger", "nurse-director"]);
    expect(seriesByGenre(null)).toHaveLength(SERIES.length);
    expect(GENRES).toHaveLength(18);
    expect(GENRES).toContain("달콤로맨스");
    expect(GENRES).toContain("타임슬립");
  });

  it("new releases are flagged", () => {
    expect(newSeries().map((s) => s.id)).toEqual([
      "fired-today",
      "secret-ledger",
      "nurse-director",
      "shining-record",
      "first-snow",
      "one-more-bowl",
    ]);
  });
});
