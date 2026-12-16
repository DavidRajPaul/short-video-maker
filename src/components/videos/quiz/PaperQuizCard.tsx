import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { PaperIllustration, sceneFor } from "./paperArt";

const { fontFamily: serif } = loadPlayfair("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: sans } = loadMontserrat("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });

export type PaperQuiz = {
  question: string;
  choices: [string, string, string];
  cta?: string;
  number?: number;
  testament?: "old" | "new";
  difficulty?: "easy" | "medium" | "hard";
  sceneKey?: string;
  theme?: "christmas" | "classic";
};

const GOLD = "#e7bf5f", GOLD2 = "#f6dc8f", GOLD3 = "#b8862f", NAVY = "#13284c", NAVY2 = "#0d1d3a", CREAM = "#fbf3df";
const goldFill = `linear-gradient(180deg,${GOLD2} 0%,${GOLD} 48%,${GOLD3} 100%)`;
const DIFF: Record<string, { label: string; bg: string }> = {
  easy: { label: "EASY", bg: "linear-gradient(180deg,#3fb465,#1f8a45)" },
  medium: { label: "MEDIUM", bg: "linear-gradient(180deg,#f39a3a,#d26b12)" },
  hard: { label: "HARD", bg: "linear-gradient(180deg,#7b2a8c,#561a66)" },
};

const Pill: React.FC<{ bg: string; color?: string; children: React.ReactNode; width?: number }> = ({ bg, color = "#fff", children, width }) =>
  <div style={{ background: bg, color, height: 70, minWidth: width, padding: "0 30px", borderRadius: 40, border: `4px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: 32, letterSpacing: 0.5, boxShadow: "0 6px 14px #00000055, inset 0 2px 0 #ffffff40", whiteSpace: "nowrap" }}>{children}</div>;

/** Pine garland with warm lights, drawn for one top corner (mirrored for the other). */
const Garland: React.FC<{ t: number; flip?: boolean }> = ({ t, flip }) => <svg width={430} height={260} viewBox="0 0 430 260" style={{ position: "absolute", top: 0, [flip ? "right" : "left"]: 0, transform: flip ? "scaleX(-1)" : undefined }}>
  {[[0, 30, 420, 60], [0, 80, 330, 30], [0, 130, 200, 90], [60, 0, 400, 10]].map(([x1, y1, x2, y2], b) => <g key={b}>
    {Array.from({ length: 26 }, (_, i) => {
      const k = i / 25, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k + Math.sin(k * 3) * 10;
      return <g key={i} transform={`translate(${x} ${y})`}>
        {[-60, -30, 30, 60, 150, 210].map((a, j) => <rect key={j} x={0} y={-2} width={34 - (j % 2) * 8} height={4} rx={2} fill={["#1d5a3a", "#2c7a4c", "#174a31"][(i + j) % 3]} transform={`rotate(${a + i * 7})`} />)}
      </g>;
    })}
  </g>)}
  <path d="M0 110 Q150 170 330 70" stroke="#3b2a1a" strokeWidth={3} fill="none" opacity={0.6} />
  {Array.from({ length: 8 }, (_, i) => {
    const k = (i + 0.5) / 8, x = 330 * k, y = 110 + (70 - 110) * k + Math.sin(k * Math.PI) * 50;
    const glow = 0.7 + 0.3 * Math.sin(t * 2.4 + i * 1.9);
    return <g key={i} opacity={glow}><circle cx={x} cy={y + 12} r={20} fill="#ffd77a" opacity={0.35} /><ellipse cx={x} cy={y + 12} rx={6} ry={9} fill="#fff3c4" /></g>;
  })}
</svg>;

const Bauble: React.FC<{ x: number; len: number; t: number; i: number }> = ({ x, len, t, i }) => <div style={{ position: "absolute", left: x - 40, top: 0, width: 80, height: len + 90, transformOrigin: "40px 0", transform: `rotate(${Math.sin(t * 1.3 + i) * 3}deg)` }}>
  <div style={{ position: "absolute", left: 39, top: 0, width: 2, height: len, background: "#f6dc8f99" }} />
  <div style={{ position: "absolute", left: 30, top: len - 6, width: 20, height: 14, borderRadius: 4, background: GOLD2 }} />
  <div style={{ position: "absolute", left: 6, top: len + 6, width: 68, height: 68, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#fff6d2 0%,#f2c75e 30%,#b8862f 75%,#7d5718 100%)", boxShadow: "0 8px 18px #0006" }} />
</div>;

const Holly: React.FC<{ style: React.CSSProperties }> = ({ style }) => <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", ...style }}>
  <path d="M8 40 Q16 22 34 26 Q28 32 32 38 Q22 36 18 46 Q14 40 8 40Z" fill={GOLD} />
  <path d="M30 14 Q46 12 56 28 Q48 28 46 36 Q40 26 30 28 Q34 22 30 14Z" fill={GOLD} />
  {[[34, 34], [40, 40], [30, 42]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#e2a33b" />)}
</svg>;

/** Cute paper winter scene for the empty space under the card (sits behind the card). */
const WinterGround: React.FC<{ t: number }> = ({ t }) => {
  const sway = (i: number, a = 1.6) => Math.sin(t * 1.4 + i) * a;
  const tree = (x: number, base: number, h: number, i: number) => <g transform={`translate(${x} ${base}) rotate(${sway(i, 1)})`}>
    <rect x={-8} y={-22} width={16} height={24} fill="#6b3f22" />
    <path d={`M0 ${-h} L${h * 0.32} ${-h * 0.62} L${h * 0.2} ${-h * 0.62} L${h * 0.42} ${-h * 0.3} L${h * 0.28} ${-h * 0.3} L${h * 0.5} -18 L${-h * 0.5} -18 L${-h * 0.28} ${-h * 0.3} L${-h * 0.42} ${-h * 0.3} L${-h * 0.2} ${-h * 0.62} L${-h * 0.32} ${-h * 0.62}Z`} fill="#2f6b3a" />
    <path d={`M${-h * 0.4} -24 L${h * 0.42} -26`} stroke="#f6efe4" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
    {[[-0.18, -0.42], [0.2, -0.5], [-0.28, -0.2], [0.26, -0.24], [0, -0.7]].map(([dx, dy], k) => <circle key={k} cx={dx * h} cy={dy * h} r={6} fill={["#f5c24c", "#e2483d", "#7fc3e8"][k % 3]} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 2.2 + k + i))} />)}
    <path d={`M0 ${-h - 14} l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1Z`} fill="#f5c24c" />
  </g>;
  const gift = (x: number, base: number, w: number, h: number, c: string, rib: string, i: number) => <g transform={`translate(${x} ${base}) rotate(${sway(i, 1.2)})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill={c} />
    <rect x={-w / 2 - 4} y={-h - 4} width={w + 8} height={16} rx={4} fill={c} />
    <rect x={-6} y={-h - 4} width={12} height={h + 4} fill={rib} />
    <path d={`M0 ${-h - 4} Q-26 ${-h - 30} -24 ${-h - 8}Z M0 ${-h - 4} Q26 ${-h - 30} 24 ${-h - 8}Z`} fill={rib} />
  </g>;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="winterDrop"><feDropShadow dx="2" dy="6" stdDeviation="4" floodColor="#3a0508" floodOpacity="0.45" /></filter></defs>
    <path d="M0 1820 Q200 1784 430 1814 T860 1802 T1080 1808 V1920 H0Z" fill="#f7ede6" filter="url(#winterDrop)" />
    <path d="M0 1870 Q280 1846 560 1874 T1080 1860 V1920 H0Z" fill="#ffffff" opacity={0.85} />
    <g filter="url(#winterDrop)">
      {/* snowman */}
      <g transform={`translate(170 1904) scale(0.6) rotate(${sway(0, 2)})`}>
        <circle cx={0} cy={-58} r={62} fill="#fbf7f2" />
        <circle cx={0} cy={-150} r={46} fill="#fbf7f2" />
        <circle cx={0} cy={-224} r={36} fill="#fbf7f2" />
        <path d="M-40 -188 Q0 -170 40 -188 L42 -174 Q0 -156 -42 -174Z" fill="#c62a2f" />
        <path d="M26 -180 L40 -132 L24 -134 L18 -176Z" fill="#c62a2f" />
        <rect x={-38} y={-266} width={76} height={10} rx={4} fill="#2b2b33" />
        <rect x={-26} y={-312} width={52} height={50} rx={6} fill="#2b2b33" />
        <rect x={-26} y={-276} width={52} height={9} fill="#c62a2f" />
        <circle cx={-12} cy={-232} r={5} fill="#2a1a10" /><circle cx={12} cy={-232} r={5} fill="#2a1a10" />
        <path d="M0 -222 L34 -214 L0 -210Z" fill="#ef8a2c" />
        <path d="M-14 -206 Q0 -196 14 -206" stroke="#2a1a10" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={-20} cy={-216} r={6} fill="#f2998c" opacity={0.6} /><circle cx={20} cy={-216} r={6} fill="#f2998c" opacity={0.6} />
        {[-160, -136, -76, -46].map(y => <circle key={y} cx={0} cy={y} r={6} fill="#2a1a10" />)}
        <path d={`M-42 -160 L-100 ${-200 + sway(3, 8)} M-74 ${-184 + sway(3, 4)} L-92 ${-212 + sway(3, 8)}`} stroke="#6b3f22" strokeWidth={6} strokeLinecap="round" />
        <path d={`M42 -160 L100 ${-196 - sway(4, 8)}`} stroke="#6b3f22" strokeWidth={6} strokeLinecap="round" />
      </g>
      {tree(390, 1896, 115, 1)}
      {gift(470, 1900, 54, 42, "#2f6b3a", "#f5c24c", 2)}
      {gift(528, 1902, 42, 32, "#f5c24c", "#c62a2f", 3)}
      {tree(720, 1890, 140, 4)}
      {gift(815, 1900, 50, 40, "#3c5fa8", "#f6efe4", 5)}
      {/* candy cane */}
      <g transform={`translate(930 1900) scale(0.75) rotate(${sway(6, 2)})`}>
        <path d="M0 0 L0 -110 Q0 -140 26 -140 Q52 -140 52 -112" stroke="#fbf7f2" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M0 0 L0 -110 Q0 -140 26 -140 Q52 -140 52 -112" stroke="#c62a2f" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray="14 14" />
      </g>
    </g>
  </svg>;
};

const ChristmasBackdrop: React.FC<{ t: number }> = ({ t }) => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%,#c41a25 0%,#a1121c 45%,#6c0911 100%)" }}>
  {Array.from({ length: 16 }, (_, i) => {
    const x = (i * 331 + 90) % 1080, y = (i * 517 + 140) % 1900, r = 26 + (i % 4) * 16;
    return <div key={"b" + i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: i % 3 ? "#ffb35c" : "#ffd98a", opacity: 0.08 + 0.06 * Math.sin(t * 0.8 + i), filter: "blur(6px)" }} />;
  })}
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 60 }, (_, i) => {
      const x = ((i * 173 + 47) % 1080) + Math.sin(t * 0.7 + i) * 12;
      const y = ((i * 317 + 73 + t * (22 + (i % 5) * 7)) % 1960) - 20;
      return <circle key={i} cx={x} cy={y} r={2 + (i % 4)} fill="#fff8ee" opacity={0.3 + (i % 4) * 0.12} />;
    })}
  </svg>
  <WinterGround t={t} />
  <Garland t={t} />
  <Garland t={t} flip />
  <Bauble x={62} len={200} t={t} i={0} />
  <Bauble x={1018} len={200} t={t} i={2} />
</AbsoluteFill>;

const ClassicBackdrop: React.FC<{ t: number }> = ({ t }) => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%,#2f6aa0 0%,#1b4672 50%,#0f2a4a 100%)" }}>
  {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 540, top: -200, width: 1400, height: 60, background: "#fff3c414", transformOrigin: "0 50%", transform: `rotate(${40 + i * 15 + Math.sin(t * 0.3) * 2}deg)` }} />)}
</AbsoluteFill>;

/**
 * Paper-cutout quiz card (Dec 2026 design). Everything that matters is on
 * screen from frame 0 so the first frame works as a thumbnail; motion is
 * frame-driven and deterministic. The answer is never shown.
 */
export const PaperQuizCard: React.FC<{ quiz: PaperQuiz; frame: number; fps: number; countdownStart: number }> = ({ quiz, frame, fps, countdownStart }) => {
  const t = frame / fps;
  const christmas = quiz.theme !== "classic";
  const q = quiz.question;
  const questionFont = q.length > 80 ? 50 : q.length > 58 ? 56 : q.length > 38 ? 62 : 68;
  const longest = Math.max(...quiz.choices.map(c => c.length));
  const optionFont = longest > 22 ? 38 : longest > 16 ? 44 : 52;
  const remaining = Math.max(0, 5 - Math.max(0, t - countdownStart));
  const secs = Math.ceil(remaining - 1e-6);
  const timerLabel = t < countdownStart ? "5 SECONDS" : secs > 0 ? `${secs} SECOND${secs === 1 ? "" : "S"}` : "TIME'S UP!";
  const fill = t < countdownStart ? 100 : remaining / 5 * 100;
  const diff = DIFF[quiz.difficulty ?? ""];
  const scene = sceneFor(quiz.sceneKey, q);
  const pop = Math.min(1, frame / 14);
  const pulse = 1 + 0.025 * Math.sin(t * 4);
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    {christmas ? <ChristmasBackdrop t={t} /> : <ClassicBackdrop t={t} />}
    {/* Title banner */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 92, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", background: `linear-gradient(180deg,#1c3765,${NAVY2})`, border: `5px solid ${GOLD}`, borderRadius: 60, padding: "14px 56px 18px", boxShadow: "0 10px 28px #0008, inset 0 0 0 3px #0d1d3a, inset 0 0 0 5px #e7bf5f55" }}>
        <span style={{ fontFamily: serif, fontWeight: 800, fontSize: 60, letterSpacing: 1, background: goldFill, WebkitBackgroundClip: "text", color: "transparent", whiteSpace: "nowrap" }}>GRACE IN A MINUTE</span>
        {christmas && <svg width={44} height={44} viewBox="-22 -22 44 44" style={{ position: "absolute", left: "50%", top: -26, marginLeft: -22, opacity: 0.85 + 0.15 * Math.sin(t * 3) }}><path d="M0 -20 L4 -4 L20 0 L4 4 L0 20 L-4 4 L-20 0 L-4 -4Z" fill={GOLD2} /></svg>}
      </div>
    </div>
    {/* Question number, testament and difficulty */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", gap: 18 }}>
      {quiz.number !== undefined && <Pill bg={goldFill} color={NAVY}>Q-{String(quiz.number).padStart(2, "0")}</Pill>}
      {quiz.testament && <Pill bg="linear-gradient(180deg,#22704a,#164a31)">{quiz.testament === "new" ? "NEW TESTAMENT" : "OLD TESTAMENT"}</Pill>}
      {diff && <Pill bg={diff.bg}>{diff.label}</Pill>}
    </div>
    {/* 5-second thinking timer; counts down while the closing prompt plays */}
    <div style={{ position: "absolute", left: 170, right: 170, top: 334, height: 66, borderRadius: 40, background: "linear-gradient(180deg,#8a6420,#6b4c16)", border: `4px solid ${GOLD}`, overflow: "hidden", boxShadow: "0 6px 14px #0006" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: fill + "%", background: goldFill, borderRadius: 40 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: sans, fontWeight: 800, fontSize: 32, color: NAVY }}>
        <svg width={38} height={38} viewBox="-20 -22 40 44"><circle r={15} fill="none" stroke={NAVY} strokeWidth={4} /><rect x={-4} y={-22} width={8} height={6} rx={2} fill={NAVY} /><path d={`M0 0 L${Math.sin(t * 2) * 9} ${-Math.cos(t * 2) * 9}`} stroke={NAVY} strokeWidth={4} strokeLinecap="round" /></svg>
        {timerLabel}
      </div>
    </div>
    {/* Quiz card */}
    <div style={{ position: "absolute", left: 70, right: 70, top: 432, background: `linear-gradient(180deg,#183260,${NAVY} 40%,${NAVY2})`, border: `6px solid ${GOLD}`, borderRadius: 40, padding: "34px 36px 30px", boxShadow: "0 24px 60px #000a", outline: "2px solid #e7bf5f88", outlineOffset: -18, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
      {christmas && <><Holly style={{ left: 10, top: 10 }} /><Holly style={{ right: 10, top: 10, transform: "scaleX(-1)" }} /><Holly style={{ left: 10, bottom: 10, transform: "scaleY(-1)" }} /><Holly style={{ right: 10, bottom: 10, transform: "scale(-1,-1)" }} /></>}
      <div style={{ height: 400, borderRadius: 26, overflow: "hidden", border: `5px solid ${GOLD}`, boxShadow: "inset 0 0 0 2px #0003, 0 8px 18px #0007", flexShrink: 0, background: "#f4e8cf" }}>
        <PaperIllustration scene={scene} t={t} pop={pop} />
      </div>
      <div style={{ fontFamily: serif, fontWeight: 800, fontSize: questionFont, lineHeight: 1.14, textAlign: "center", margin: "26px 6px 26px", color: "#efcb72", overflowWrap: "break-word", textShadow: "0 3px 0 #0a1830, 0 6px 16px #0008" }}>{q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {quiz.choices.map((choice, i) => <div key={i} style={{ display: "flex", alignItems: "center", minHeight: 104, background: `linear-gradient(180deg,#fffaf0,${CREAM})`, border: `5px solid ${GOLD}`, borderRadius: 60, padding: "6px 28px 6px 10px", boxShadow: "0 6px 0 #0a1830, 0 10px 18px #0006" }}>
          <div style={{ width: 80, height: 80, flexShrink: 0, borderRadius: "50%", background: `radial-gradient(circle at 40% 35%,#24407a,${NAVY2})`, border: `4px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", color: CREAM, fontFamily: sans, fontWeight: 800, fontSize: 42 }}>{String.fromCharCode(65 + i)}</div>
          <div style={{ marginLeft: 26, color: NAVY, fontFamily: sans, fontWeight: 800, fontSize: optionFont, lineHeight: 1.1, overflowWrap: "anywhere" }}>{choice}</div>
        </div>)}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
        <div style={{ transform: `scale(${pulse})`, background: goldFill, color: NAVY, borderRadius: 50, border: "3px solid #fff3c6", padding: "16px 56px", fontFamily: sans, fontWeight: 900, fontSize: 44, letterSpacing: 0.5, boxShadow: "0 8px 20px #0008" }}>{(quiz.cta ?? "Comment A, B, or C!").toUpperCase()}</div>
      </div>
      <div style={{ marginTop: 18, textAlign: "center", color: "#f1e6cc", fontFamily: sans, fontWeight: 700, fontSize: 32 }}>Answer in the description</div>
    </div>
  </AbsoluteFill>;
};
