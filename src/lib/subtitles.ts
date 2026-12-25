/** Tiny WebVTT parser for the player's bottom-center caption layer. */

export type Cue = { start: number; end: number; text: string };

function parseTimestamp(raw: string): number | null {
  const m = raw.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?$/);
  if (!m) return null;
  const hours = m[1] ? Number(m[1]) : 0;
  const minutes = Number(m[2]);
  const seconds = Number(m[3]);
  const ms = m[4] ? Number(m[4].padEnd(3, "0")) : 0;
  return hours * 3600 + minutes * 60 + seconds + ms / 1000;
}

export function parseVtt(input: string): Cue[] {
  const text = input.replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  const blocks = text.split(/\n{2,}/);
  const cues: Cue[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trimEnd()).filter(Boolean);
    if (lines.length === 0) continue;
    if (lines[0].startsWith("WEBVTT") || lines[0].startsWith("NOTE")) continue;

    const timingIndex = lines.findIndex((l) => l.includes("-->"));
    if (timingIndex === -1) continue;
    const [rawStart, rawRest] = lines[timingIndex].split("-->");
    const rawEnd = (rawRest ?? "").trim().split(/\s+/)[0];
    const start = parseTimestamp(rawStart);
    const end = parseTimestamp(rawEnd);
    if (start === null || end === null || end <= start) continue;

    const content = lines
      .slice(timingIndex + 1)
      .join("\n")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!content) continue;
    cues.push({ start, end, text: content });
  }

  return cues.sort((a, b) => a.start - b.start);
}

/** The cue that should be on screen at time t (seconds), or null. */
export function cueAt(cues: readonly Cue[], t: number): Cue | null {
  for (const cue of cues) {
    if (t >= cue.start && t < cue.end) return cue;
  }
  return null;
}
