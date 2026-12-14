// CI-only preview: real kokoro-js voice blend + real HistoryQuizVideo layout.
// Usage: npx ts-node --transpile-only tools/on-this-day/ci-preview.ts
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { createShortInput } from "../../src/types/shorts";
import { Kokoro } from "../../src/short-creator/libraries/Kokoro";
import { planNarration } from "../../src/short-creator/libraries/NarrationPlanner";
import { composeNarrationAudio } from "../../src/short-creator/libraries/NarrationAudio";

(async () => {
  const request = createShortInput.parse(JSON.parse(fs.readFileSync("tools/on-this-day/sample-request.json", "utf8")));
  const kokoro = await Kokoro.init("q8");
  const dir = path.resolve("public/otd-preview");
  fs.mkdirSync(dir, { recursive: true });
  const segments: { file: string; seconds: number }[] = [];
  for (const [i, scene] of request.scenes.entries()) {
    const plan = planNarration(scene, request.config);
    const parts = [];
    for (const seg of plan.segments) {
      const speech = await kokoro.generate(seg.text, request.config.voice ?? "af_heart", plan.speed);
      // Same normalization as production (ffmpeg -> 16 kHz mono PCM).
      const raw = path.join(dir, "raw.wav"), norm = path.join(dir, "norm.wav");
      fs.writeFileSync(raw, Buffer.from(speech.audio));
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", norm]);
      const wav = fs.readFileSync(norm);
      parts.push({ wav: Uint8Array.from(wav).buffer, captions: [], pauseAfterMs: seg.pauseAfterMs });
    }
    const composed = composeNarrationAudio(parts);
    const file = `s${i}.wav`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(composed.audio));
    segments.push({ file, seconds: composed.audioLength });
  }
  fs.writeFileSync(path.join(dir, "segments.json"), JSON.stringify(segments));
  console.log(JSON.stringify(segments));
  const blend = path.resolve(path.dirname(require.resolve("kokoro-js")), "../voices/am_deep.bin");
  console.log("blend file", fs.existsSync(blend) ? fs.statSync(blend).size : "missing");
})().catch((e) => { console.error(e); process.exit(1); });
