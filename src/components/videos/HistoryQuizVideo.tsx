import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import type { shortVideoSchema } from "../utils";
import { calculateVolume } from "../utils";

const { fontFamily } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });

const GOLD = "#ffcf5c";
const NAVY = "#0e1e3a";
const CREAM = "#fff6de";
const RED = "#d63a3a";

/** easeOutBack, clamped input; used for the pop-in of the calendar and options. */
const pop = (x: number) => {
  const v = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};

const gearPath = (cx: number, cy: number, r: number, teeth: number, ang: number) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = ang + (i * Math.PI) / teeth;
    const rr = i % 2 === 0 ? r : r * 0.82;
    for (const da of [-0.18, 0.18]) {
      const b = a + (da * Math.PI) / teeth;
      pts.push(`${(cx + rr * Math.cos(b)).toFixed(1)},${(cy + rr * Math.sin(b)).toFixed(1)}`);
    }
  }
  return "M" + pts.join(" L") + " Z";
};

/**
 * On This Day history quiz. Original animated layout only (no stock footage):
 * calendar page with the date, the question, and A/B/C options that pop in as
 * the narrator reads them, then a five-second countdown and a comment prompt.
 * Expected scenes: hook, question, option A, option B, option C, timer, call to action.
 * With any other scene count the options simply appear with the question.
 */
export const HistoryQuizVideo: React.FC<z.infer<typeof shortVideoSchema>> = ({ scenes, music, config }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const quiz = config.quizCard!;
  const [volume, muted] = calculateVolume(config.musicVolume);
  const t = frame / fps;
  const total = durationInFrames / fps;

  const starts: number[] = [];
  scenes.reduce((acc, s) => {
    starts.push(acc);
    return acc + s.audio.duration;
  }, 0);
  const sceneEnd = (i: number) => (starts[i] ?? 0) + (scenes[i]?.audio.duration ?? 0);
  const timed = scenes.length === 7;
  const qStart = timed ? starts[1] : 0;
  const optStart = (k: number) => (timed ? starts[2 + k] : qStart + 0.3 * k);
  const optEnd = (k: number) => (timed ? sceneEnd(2 + k) : -1);
  const timerStart = timed ? starts[5] : Number.POSITIVE_INFINITY;
  const timerEnd = timed ? starts[6] : Number.POSITIVE_INFINITY;
  const promptStart = timed ? sceneEnd(4) : 0;

  const date = quiz.date;
  const qLen = quiz.question.length;
  const qFont = qLen < 70 ? 64 : qLen < 100 ? 56 : 50;
  const oFont = Math.max(...quiz.choices.map((c) => c.length)) < 18 ? 62 : 50;
  const calScale = pop(t / 0.6);
  const qAlpha = Math.max(0, Math.min(1, (t - qStart + 0.2) / 0.4));

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily, background: "linear-gradient(180deg,#20184e 0%,#3c3c6e 100%)" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 40% at 50% 8%,#78468cb3 0%,transparent 70%)" }} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 10 }, (_, j) => {
          const a = ((60 + j * 6 + Math.sin(t * 0.3 + j) * 2) * Math.PI) / 180;
          return <line key={"beam" + j} x1={540} y1={-200} x2={540 + Math.cos(a) * 2200} y2={-200 + Math.sin(a) * 2200} stroke="#ffdca0" strokeOpacity={0.04} strokeWidth={60} />;
        })}
        <path d={gearPath(90, 1780, 120, 12, t * 0.6)} fill="none" stroke={GOLD} strokeOpacity={0.24} strokeWidth={6} />
        <path d={gearPath(270, 1860, 80, 9, -t * 0.9 + 0.2)} fill="none" stroke={GOLD} strokeOpacity={0.2} strokeWidth={6} />
        <path d={gearPath(1010, 520, 110, 11, -t * 0.5)} fill="none" stroke={GOLD} strokeOpacity={0.16} strokeWidth={6} />
        {Array.from({ length: 36 }, (_, j) => {
          const x = (((j * 151 + Math.sin(t * 0.7 + j) * 30) % 1080) + 1080) % 1080;
          const y = (((j * 263 - t * (18 + (j % 5) * 6)) % 1920) + 1920) % 1920;
          return <circle key={"dust" + j} cx={x} cy={y} r={3} fill="#ffecbe" opacity={Math.max(0, (60 + 60 * Math.sin(t * 2 + j)) / 255)} />;
        })}
      </svg>

      {/* ON THIS DAY badge */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, height: 90, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#101c36eb", border: `4px solid ${GOLD}`, borderRadius: 45, padding: "0 50px", display: "flex", alignItems: "center", color: GOLD, fontSize: 44, fontWeight: 900, letterSpacing: 1 }}>ON THIS DAY</div>
      </div>

      {/* Swinging calendar page */}
      {date && calScale > 0.01 && (
        <div style={{ position: "absolute", left: 540 - 210, top: 390 - 150, width: 420, height: 300, transform: `scale(${calScale}) rotate(${Math.sin(t * 1.8) * 3}deg)` }}>
          <div style={{ position: "absolute", left: 10, top: 10, width: 400, height: 280, borderRadius: 28, background: CREAM, overflow: "hidden", boxShadow: "0 18px 40px #00000059" }}>
            <div style={{ height: 82, background: RED, color: "#fff", fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{date.month.toUpperCase()}</div>
            <div style={{ color: NAVY, fontSize: 130, fontWeight: 900, lineHeight: "140px", textAlign: "center" }}>{date.day}</div>
            <div style={{ color: "#963c32", fontSize: 40, fontWeight: 800, textAlign: "center", marginTop: -8 }}>{date.year}</div>
          </div>
          {[110, 310].map((hx) => <div key={hx} style={{ position: "absolute", left: hx - 12, top: 0, width: 24, height: 24, borderRadius: 12, background: "#3c3c46" }} />)}
        </div>
      )}

      {/* Question card */}
      <div style={{ position: "absolute", left: 60, right: 60, top: date ? 580 : 300, height: date ? 900 : 1180, borderRadius: 46, background: "#0c1830ee", border: `6px solid ${GOLD}`, padding: "34px 40px 40px", display: "flex", flexDirection: "column" }}>
        <div style={{ color: GOLD, fontSize: 40, fontWeight: 900, textAlign: "center", letterSpacing: 1 }}>HISTORY QUIZ</div>
        <div style={{ color: "#fff", opacity: qAlpha, fontSize: qFont, fontWeight: 800, lineHeight: 1.18, textAlign: "center", margin: "26px 20px 40px" }}>{quiz.question}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 34, paddingBottom: 10 }}>
          {quiz.choices.map((choice, k) => {
            const p = pop((t - optStart(k) + 0.1) / 0.35);
            const reading = timed && t >= optStart(k) - 0.1 && t <= optEnd(k) + 0.15;
            const sc = p * (reading ? 1.05 : 1);
            return (
              <div key={k} style={{ position: "relative", minHeight: 150, transform: `scale(${Math.max(0, sc)})`, opacity: p <= 0 ? 0 : 1 }}>
                <div style={{ position: "absolute", inset: 0, top: 8, borderRadius: 30, background: "#050e1ec8" }} />
                <div style={{ position: "relative", minHeight: 150, borderRadius: 34, background: ["#fff4d2", "#e2f1ff", "#f6e6ff"][k], border: `8px solid ${reading ? GOLD : "transparent"}`, display: "flex", alignItems: "center", padding: "8px 24px 8px 18px", boxSizing: "border-box" }}>
                  <div style={{ width: 88, height: 88, borderRadius: 44, background: NAVY, color: GOLD, fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{"ABC"[k]}</div>
                  <div style={{ flex: 1, color: NAVY, fontSize: oFont, fontWeight: 800, textAlign: "center", lineHeight: 1.1, overflowWrap: "anywhere" }}>{choice}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Countdown ring, then the comment prompt */}
      {t >= timerStart && t < timerEnd ? (() => {
        const rem = Math.max(0, 5 - ((t - timerStart) * 5) / Math.max(0.1, timerEnd - timerStart));
        const n = Math.max(1, Math.ceil(rem));
        const r = 105;
        const pulse = 1 + 0.06 * Math.sin((t - timerStart) * 2 * Math.PI);
        const a1 = -Math.PI / 2;
        const a2 = a1 + (2 * Math.PI * rem) / 5;
        const large = a2 - a1 > Math.PI ? 1 : 0;
        const arc = rem >= 4.999
          ? `M540 ${1640 - r} A${r} ${r} 0 1 1 539.9 ${1640 - r}`
          : `M${540 + r * Math.cos(a1)} ${1640 + r * Math.sin(a1)} A${r} ${r} 0 ${large} 1 ${540 + r * Math.cos(a2)} ${1640 + r * Math.sin(a2)}`;
        return (
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={1640} r={r * pulse} fill="#0c1830f0" />
            <path d={arc} fill="none" stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
            <text x={540} y={1678} textAnchor="middle" fill="#fff" fontSize={110} fontWeight={900} fontFamily={fontFamily}>{n}</text>
          </svg>
        );
      })() : t >= promptStart && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1555, textAlign: "center", opacity: Math.min(1, (t - promptStart) / 0.3) }}>
          <div style={{ color: GOLD, fontSize: 62, fontWeight: 900 }}>{quiz.cta ?? "Comment A, B or C!"}</div>
          <div style={{ color: "#fff", fontSize: 40, fontWeight: 700, marginTop: 18 }}>Answer is in the description</div>
        </div>
      )}

      {/* Progress bar */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1800, height: 14, borderRadius: 8, background: "#ffffff5a", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.min(1, t / Math.max(0.1, total)) * 100}%`, background: GOLD }} />
      </div>

      {scenes.map((scene, i) => (
        <Sequence key={i} from={Math.round(starts[i] * fps)} durationInFrames={Math.max(1, Math.round(scene.audio.duration * fps))}>
          <Audio src={scene.audio.url} />
        </Sequence>
      ))}
      {music.url ? <Audio loop src={music.url} startFrom={music.start * fps} endAt={music.end * fps} volume={volume * 0.35} muted={muted} /> : null}
    </AbsoluteFill>
  );
};
