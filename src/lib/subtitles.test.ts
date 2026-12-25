import { describe, expect, it } from "vitest";
import { cueAt, parseVtt } from "@/lib/subtitles";

const SAMPLE = `WEBVTT

00:00:21.900 --> 00:00:23.950
I'm— I'm so sorry!

00:00:29.950 --> 00:00:32.700
This progression...
you wrote it?

2
01:02:03.500 --> 01:02:05.000
Long one
`;

describe("parseVtt", () => {
  it("parses timestamps and multi-line cue text", () => {
    const cues = parseVtt(SAMPLE);
    expect(cues).toHaveLength(3);
    expect(cues[0]).toEqual({ start: 21.9, end: 23.95, text: "I'm— I'm so sorry!" });
    expect(cues[1].text).toBe("This progression...\nyou wrote it?");
    expect(cues[2].start).toBe(3723.5);
  });

  it("handles short (HH omitted) timestamps and strips inline tags", () => {
    const cues = parseVtt("WEBVTT\n\n01:02.000 --> 01:03.500\n<v Speaker>안녕</v>\n");
    expect(cues).toEqual([{ start: 62, end: 63.5, text: "안녕" }]);
  });

  it("skips NOTE blocks and malformed timings", () => {
    const cues = parseVtt(
      "WEBVTT\n\nNOTE ignore me\n\n00:05.000 --> 00:04.000\nbackwards\n\n00:01.000 --> 00:02.000\nok\n",
    );
    expect(cues).toHaveLength(1);
    expect(cues[0].text).toBe("ok");
  });

  it("cueAt returns the active cue or null", () => {
    const cues = parseVtt(SAMPLE);
    expect(cueAt(cues, 22.5)?.text).toBe("I'm— I'm so sorry!");
    expect(cueAt(cues, 25)).toBeNull();
    expect(cueAt(cues, 31.5)?.text).toContain("This progression");
    expect(cueAt(cues, 0)).toBeNull();
  });
});
