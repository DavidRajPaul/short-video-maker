import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { renderDevotionalFallback } from "./devotionalFallback";
import { runMedia } from "./libraries/StockSafety";

test("renders moving footage for the first devotional scene without any stock clips", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "devotional-fallback-"));
  try {
    const output = path.join(dir, "scene.mp4");
    const crop = "scale=270:480:force_original_aspect_ratio=increase,crop=270:480,setsar=1";
    const id = await renderDevotionalFallback(path.resolve(__dirname, "../.."), output, crop, 14);

    expect(id).toBe("bundled-devotional-lake");
    const { stdout } = await runMedia("ffprobe", [
      "-v", "error", "-show_entries", "stream=width,height:format=duration", "-of", "json", output,
    ]);
    const metadata = JSON.parse(stdout);
    expect(metadata.streams).toEqual([{ width: 270, height: 480 }]);
    expect(Number(metadata.format.duration)).toBeGreaterThanOrEqual(14);

    const { stderr } = await runMedia("ffmpeg", [
      "-hide_banner", "-i", output, "-vf", "scale=160:-2,freezedetect=n=-45dB:d=0.9",
      "-an", "-f", "null", "-",
    ]);
    expect(stderr).not.toContain("freeze_start");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}, 20000);
