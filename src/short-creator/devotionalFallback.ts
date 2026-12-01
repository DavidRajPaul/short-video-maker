import path from "node:path";
import { runMedia } from "./libraries/StockSafety";

// Waves on Saint Mary Lake, NPS / Jacob W. Frank (US public domain).
// Trimmed, muted and re-encoded from:
// https://commons.wikimedia.org/wiki/File:Waves_on_Saint_Mary_Lake_(25568819333).webm
const bundledLakeId = "bundled-devotional-lake";

export async function renderDevotionalFallback(
  packageDir: string,
  output: string,
  crop: string,
  audioLength: number,
  previousFootage?: { path: string; id: string },
): Promise<string> {
  const source = previousFootage ?? {
    path: path.join(packageDir, "public", "grace", "devotional-lake.mp4"),
    id: bundledLakeId,
  };
  await runMedia("ffmpeg", [
    "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", source.path,
    "-t", String(audioLength + 0.2), "-vf", crop, "-an", "-threads", "2",
    "-preset", "ultrafast", "-pix_fmt", "yuv420p", output,
  ], { timeout: 90000 });
  return source.id;
}
