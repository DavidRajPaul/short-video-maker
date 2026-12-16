import React from "react";

/**
 * Code-drawn paper-cutout illustrations for the Bible Brain Teaser card.
 * Every piece is flat SVG with a paper drop shadow and grain, so renders are
 * free, deterministic and need no image service. A scene hints at the story
 * in the question; it must never show the answer (no counts, no answer figure).
 */

export const P = {
  sky: "#f4e8cf", sky2: "#ead7b1", sand: "#e6cc9c", sand2: "#d5b27e", sand3: "#c19763", sand4: "#a97c4c",
  brown: "#8b5a3c", dark: "#5c3b29", cream: "#f8efdc", gold: "#d6a03c", gold2: "#f1c766",
  red: "#ad3a33", green: "#5f7c4b", green2: "#87a066", green3: "#435c37", stone: "#aaa298", stone2: "#8a8279",
  water: "#86b6c6", water2: "#5f95aa", water3: "#467d93", night: "#2b3a5e", night2: "#3d5281", night3: "#22304f",
  purple: "#6f3f7e", white: "#fcf7ec", flame: "#e47b35", flame2: "#f5c24c", bone: "#efe3c8",
  skin: "#c58d5f", robe: "#9a6a48", robe2: "#58788b", robe3: "#7d5a7a", cloth: "#e9dcc0",
};

type Piece = (o?: { c?: string; c2?: string }) => React.ReactElement;

/** Small cute face for a paper head of radius r centred at (x, y). */
const face = (x: number, y: number, r: number, beard = false) => <g>
  {beard && <path d={`M${x - r} ${y + r * 0.15} Q${x} ${y + r * 1.45} ${x + r} ${y + r * 0.15} Q${x + r * 0.7} ${y + r * 0.95} ${x} ${y + r * 1.05} Q${x - r * 0.7} ${y + r * 0.95} ${x - r} ${y + r * 0.15}Z`} fill={P.dark} opacity={0.5} />}
  <circle cx={x - r * 0.36} cy={y - r * 0.14} r={r * 0.15} fill="#2a1a10" />
  <circle cx={x + r * 0.36} cy={y - r * 0.14} r={r * 0.15} fill="#2a1a10" />
  <circle cx={x - r * 0.31} cy={y - r * 0.2} r={r * 0.05} fill="#fff" />
  <circle cx={x + r * 0.41} cy={y - r * 0.2} r={r * 0.05} fill="#fff" />
  <ellipse cx={x} cy={y + r * 0.12} rx={r * 0.12} ry={r * 0.09} fill="#a0603a" />
  <circle cx={x - r * 0.6} cy={y + r * 0.2} r={r * 0.16} fill="#e98a7a" opacity={0.55} />
  <circle cx={x + r * 0.6} cy={y + r * 0.2} r={r * 0.16} fill="#e98a7a" opacity={0.55} />
  <path d={`M${x - r * 0.26} ${y + r * 0.34} Q${x} ${y + r * 0.58} ${x + r * 0.26} ${y + r * 0.34}`} stroke="#5a2a18" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
</g>;

// ---------- People ----------
const figure: Piece = ({ c = P.robe, c2 = P.cloth } = {}) => <g>
  <path d="M-21 -84 Q-22 -112 0 -114 Q22 -112 21 -84 L24 -66 L-24 -66Z" fill={c2} />
  <path d="M-27 0 L-20 -66 Q0 -76 20 -66 L27 0Z" fill={c} />
  <path d="M-23 -36 L23 -36 L24 -28 L-24 -28Z" fill={P.dark} opacity={0.45} />
  <path d="M-6 -62 L6 -62 L9 0 L-9 0Z" fill="#00000012" />
  <circle cx={0} cy={-86} r={13} fill={P.skin} />
  {face(0, -86, 13, true)}
</g>;
const kneeling: Piece = ({ c = P.robe, c2 = P.cloth } = {}) => <g>
  <path d="M-34 0 Q-36 -26 -12 -30 L-8 -56 Q6 -64 18 -54 L26 -20 L30 0Z" fill={c} />
  <circle cx={6} cy={-72} r={13} fill={P.skin} />
  {face(6, -72, 13)}
  <path d="M-9 -74 Q6 -96 22 -74 L24 -58 Q6 -66 -10 -58Z" fill={c2} />
</g>;
const lying: Piece = ({ c = P.robe } = {}) => <g>
  <path d="M-60 0 Q-58 -20 -30 -22 L40 -20 Q54 -18 52 0Z" fill={c} />
  <circle cx={-66} cy={-12} r={12} fill={P.skin} />
  {face(-66, -12, 12)}
</g>;
const crowd: Piece = () => <g>
  {[-90, -60, -30, 0, 30, 60, 90].map((x, i) => <g key={i} transform={`translate(${x} ${i % 2 ? 0 : 6}) scale(${0.55 + (i % 3) * 0.06})`}>
    {figure({ c: [P.robe, P.robe2, P.robe3, P.green][i % 4] })}
  </g>)}
</g>;
const angel: Piece = () => <g>
  <path d="M-10 -70 Q-70 -110 -64 -40 Q-40 -60 -12 -46Z" fill={P.white} />
  <path d="M10 -70 Q70 -110 64 -40 Q40 -60 12 -46Z" fill={P.white} />
  {figure({ c: P.cream, c2: P.white })}
  <ellipse cx={0} cy={-110} rx={16} ry={5} fill="none" stroke={P.gold2} strokeWidth={4} />
</g>;
const baby: Piece = () => <g>
  <ellipse cx={0} cy={-14} rx={34} ry={14} fill={P.cloth} />
  <path d="M-26 -14 Q0 -2 26 -14" stroke={P.sand2} strokeWidth={3} fill="none" />
  <circle cx={30} cy={-18} r={10} fill={P.skin} />
  {face(30, -18, 10)}
</g>;

// ---------- Royal & holy objects ----------
const crown: Piece = ({ c = P.gold } = {}) => <g>
  <path d="M-40 0 L-44 -42 L-22 -22 L0 -50 L22 -22 L44 -42 L40 0Z" fill={c} />
  <rect x={-42} y={-10} width={84} height={10} rx={3} fill="#b07f25" />
  {[-22, 0, 22].map(x => <circle key={x} cx={x} cy={-5} r={3.5} fill={P.red} />)}
  {[-44, 0, 44].map(x => <circle key={x} cx={x} cy={x === 0 ? -52 : -44} r={4} fill={P.gold2} />)}
</g>;
const scepter: Piece = () => <g transform="rotate(18)">
  <rect x={-4} y={-120} width={8} height={120} rx={3} fill={P.gold} />
  <circle cx={0} cy={-126} r={11} fill={P.gold2} />
</g>;
const scroll: Piece = () => <g>
  <rect x={-46} y={-56} width={92} height={50} fill={P.cream} />
  {[-42, -34, -26, -18].map(y => <rect key={y} x={-34} y={y} width={68} height={3} rx={1.5} fill={P.sand3} opacity={0.6} />)}
  <rect x={-54} y={-62} width={12} height={62} rx={6} fill={P.brown} />
  <rect x={42} y={-62} width={12} height={62} rx={6} fill={P.brown} />
</g>;
const lamp: Piece = () => <g>
  <path d="M-34 -10 Q-30 -30 0 -30 Q34 -30 44 -24 L30 -12 Q0 0 -34 -10Z" fill={P.sand4} />
  <path d="M40 -26 Q50 -52 42 -62 Q60 -46 48 -26Z" fill={P.flame2} />
  <path d="M43 -28 Q49 -44 45 -50 Q55 -40 47 -28Z" fill={P.flame} />
  <rect x={-14} y={-8} width={28} height={8} rx={3} fill={P.brown} />
</g>;
const star: Piece = ({ c = P.gold2 } = {}) => <g>
  <circle r={30} fill={c} opacity={0.25} />
  <path d="M0 -40 L8 -8 L40 0 L8 8 L0 40 L-8 8 L-40 0 L-8 -8Z" fill={c} />
  <path d="M0 -20 L14 -14 L20 0 L14 14 L0 20 L-14 14 L-20 0 L-14 -14Z" fill={c} opacity={0.6} />
</g>;
const moon: Piece = () => <path d="M10 -30 A30 30 0 1 0 10 30 A24 24 0 1 1 10 -30Z" fill={P.cream} />;
const sun: Piece = () => <g>
  {Array.from({ length: 12 }, (_, i) => <path key={i} d="M-6 -36 L0 -54 L6 -36Z" fill={P.gold2} transform={`rotate(${i * 30})`} />)}
  <circle r={32} fill={P.gold2} />
</g>;
const cloud: Piece = () => <path d="M-60 0 Q-62 -24 -36 -24 Q-30 -48 -4 -44 Q14 -62 34 -42 Q62 -44 60 0Z" fill={P.white} />;
const rays: Piece = () => <g opacity={0.8}>
  {[-50, -25, 0, 25, 50].map(a => <path key={a} d="M-14 0 L0 -260 L14 0Z" fill={P.gold2} opacity={0.45} transform={`rotate(${a + 180})`} />)}
  <circle r={26} fill={P.white} />
</g>;
const tablet: Piece = () => <path d="M-30 0 L-30 -60 Q-30 -84 0 -84 Q30 -84 30 -60 L30 0Z" fill={P.stone} />;

// ---------- Nature ----------
const rocks: Piece = () => <g>
  <path d="M-40 0 Q-44 -22 -24 -26 Q-6 -30 0 -12 L4 0Z" fill={P.stone} />
  <path d="M-4 0 Q0 -16 16 -18 Q34 -16 34 0Z" fill={P.stone2} />
</g>;
const grass: Piece = ({ c = P.green2 } = {}) => <path d="M-24 0 L-18 -30 L-12 -4 L-6 -40 L0 -6 L8 -34 L12 -4 L20 -26 L24 0Z" fill={c} />;
const palm: Piece = () => <g>
  <path d="M-6 0 Q-2 -80 6 -150 L12 -150 Q6 -80 8 0Z" fill={P.brown} />
  {[-60, -25, 15, 55, 90].map((a, i) => <path key={i} d="M0 0 Q30 -14 70 8 Q30 -2 0 6Z" fill={i % 2 ? P.green : P.green2} transform={`translate(8 -150) rotate(${a - 30})`} />)}
</g>;
const olive: Piece = () => <g>
  <path d="M-8 0 Q-16 -40 -4 -70 L6 -70 Q14 -36 8 0Z" fill={P.dark} />
  <path d="M-60 -70 Q-64 -120 -14 -126 Q10 -150 40 -126 Q74 -118 62 -76 Q30 -56 -60 -70Z" fill={P.green3} />
</g>;
const tree: Piece = () => <g>
  <rect x={-8} y={-70} width={16} height={70} fill={P.brown} />
  <path d="M-50 -60 Q-60 -130 0 -140 Q60 -130 50 -60Z" fill={P.green} />
</g>;
const lily: Piece = () => <g>
  <path d="M0 0 Q-4 -40 0 -70" stroke={P.green} strokeWidth={5} fill="none" />
  <path d="M0 -70 L-16 -96 L-4 -84 L0 -104 L4 -84 L16 -96Z" fill={P.white} />
</g>;
const lion: Piece = () => <g>
  <path d="M-70 -18 Q-74 -54 -30 -58 L30 -56 Q56 -52 54 -18 Z" fill={P.gold} />
  {[-58, -36, 22, 42].map(x => <rect key={x} x={x} y={-24} width={13} height={24} rx={4} fill="#c08a2e" />)}
  <path d="M-70 -40 Q-96 -56 -100 -86" stroke="#c08a2e" strokeWidth={6} fill="none" />
  <circle cx={-100} cy={-88} r={8} fill={P.brown} />
  <circle cx={56} cy={-64} r={34} fill={P.brown} />
  <circle cx={60} cy={-62} r={22} fill={P.gold} />
  <circle cx={68} cy={-66} r={3} fill={P.dark} />
  <path d="M76 -56 L84 -54 L76 -50Z" fill={P.dark} />
</g>;
const camel: Piece = () => <g>
  <path d="M-60 -60 Q-50 -100 -26 -80 Q-12 -110 10 -80 Q24 -70 36 -78 L50 -110 L70 -112 L72 -100 L58 -96 L44 -60Z" fill={P.sand4} />
  {[-52, -36, 12, 28].map(x => <rect key={x} x={x} y={-62} width={9} height={62} rx={3} fill="#8c6238" />)}
</g>;
const rooster: Piece = () => <g>
  <path d="M-34 -30 Q-40 -64 -6 -66 Q10 -90 24 -70 Q34 -56 20 -36 Q8 -18 -20 -22Z" fill={P.red} />
  <path d="M-34 -40 Q-60 -70 -48 -96 Q-40 -64 -30 -58Z" fill={P.green3} />
  <path d="M10 -82 L14 -94 L18 -84 L22 -92 L24 -80Z" fill={P.red} />
  <path d="M28 -72 L40 -68 L28 -64Z" fill={P.gold} />
  <rect x={-8} y={-24} width={4} height={24} fill={P.gold} /><rect x={4} y={-24} width={4} height={24} fill={P.gold} />
</g>;
const snake: Piece = () => <path d="M-60 -6 Q-40 -30 -20 -8 Q0 14 20 -10 Q36 -30 52 -16 Q62 -8 58 -2 Q48 -16 34 -2 Q18 18 -2 2 Q-20 -14 -40 6 Q-52 14 -60 -6Z" fill={P.green3} />;
const bones: Piece = () => <g>
  {[[-50, -6, 20], [-6, -14, -15], [40, -4, 8], [12, -2, 70]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-24} y={-4} width={48} height={8} rx={4} fill={P.bone} />
    {[-24, 24].map(e => <g key={e}><circle cx={e} cy={-5} r={6} fill={P.bone} /><circle cx={e} cy={5} r={6} fill={P.bone} /></g>)}
  </g>)}
  <circle cx={-80} cy={-14} r={14} fill={P.bone} />
</g>;
const whirl: Piece = () => <g fill="none" strokeLinecap="round">
  {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${-70 + i * 14} ${-i * 34} Q0 ${-i * 34 - 26} ${70 - i * 14} ${-i * 34}`} stroke={i % 2 ? P.white : P.cloth} strokeWidth={12 - i} />)}
</g>;
const lightning: Piece = () => <path d="M10 -120 L-16 -54 L2 -54 L-12 0 L26 -72 L6 -72 L22 -120Z" fill={P.gold2} />;
const flames: Piece = () => <g>
  <path d="M-40 0 Q-50 -40 -24 -70 Q-20 -40 -6 -36 Q-10 -80 18 -110 Q14 -60 34 -50 Q40 -70 36 -86 Q66 -50 40 0Z" fill={P.flame} />
  <path d="M-22 0 Q-28 -26 -10 -44 Q-6 -24 6 -22 Q4 -50 22 -68 Q22 -36 30 -30 Q38 -16 26 0Z" fill={P.flame2} />
</g>;

// ---------- Buildings ----------
const columns: Piece = () => <g>
  <rect x={-110} y={-176} width={220} height={18} fill={P.cream} />
  <path d="M-118 -176 L0 -206 L118 -176Z" fill={P.cream} />
  {[-90, -30, 30, 90].map(x => <rect key={x} x={x - 12} y={-158} width={24} height={158} fill={P.white} />)}
</g>;
const house: Piece = () => <g>
  <rect x={-50} y={-80} width={100} height={80} fill={P.sand2} />
  <rect x={-56} y={-88} width={112} height={10} fill={P.sand3} />
  <path d="M-14 0 L-14 -40 Q0 -54 14 -40 L14 0Z" fill={P.dark} />
  <rect x={24} y={-62} width={14} height={16} fill={P.dark} />
</g>;
const gate: Piece = () => <g>
  <rect x={-90} y={-130} width={180} height={130} fill={P.sand3} />
  {[-90, -60, -30, 0, 30, 60].map(x => <rect key={x} x={x} y={-146} width={18} height={16} fill={P.sand3} />)}
  <path d="M-34 0 L-34 -70 Q0 -110 34 -70 L34 0Z" fill={P.dark} />
</g>;
const wall: Piece = () => <g>
  {[0, 1, 2, 3, 4].map(r => Array.from({ length: 6 - (r > 2 ? r - 2 : 0) }, (_, i) => <rect key={r + "-" + i} x={-120 + i * 42 + (r % 2) * 20} y={-26 - r * 26} width={38} height={22} rx={2} fill={r % 2 ? P.sand3 : P.sand2} />))}
  <rect x={-12} y={-58} width={30} height={22} rx={2} fill={P.sand2} transform="rotate(-12 120 -120)" />
</g>;
const tower: Piece = () => <g>
  <rect x={-50} y={-230} width={100} height={230} fill={P.sand2} />
  <rect x={-58} y={-240} width={116} height={14} fill={P.sand3} />
  {[-200, -140].map(y => <path key={y} d={`M-16 ${y + 40} L-16 ${y} Q0 ${y - 16} 16 ${y} L16 ${y + 40}Z`} fill={y === -200 ? P.gold2 : P.dark} />)}
</g>;
const cave: Piece = () => <g>
  <path d="M-130 0 Q-130 -150 0 -160 Q130 -150 130 0Z" fill={P.stone2} />
  <path d="M-80 0 Q-80 -100 0 -106 Q80 -100 80 0Z" fill={P.night3} />
</g>;
const tomb: Piece = () => <g>
  <path d="M-110 0 Q-116 -130 0 -140 Q110 -132 110 0Z" fill={P.stone} />
  <path d="M-50 0 Q-50 -70 0 -76 Q40 -70 40 0Z" fill={P.night3} />
  <circle cx={68} cy={-46} r={46} fill={P.stone2} />
  <circle cx={68} cy={-46} r={36} fill="none" stroke={P.stone} strokeWidth={3} />
</g>;
const furnace: Piece = () => <g>
  <path d="M-110 0 L-100 -150 Q0 -190 100 -150 L110 0Z" fill={P.brown} />
  {[-120, -80, -40].map(y => <rect key={y} x={-104} y={y} width={208} height={4} fill={P.dark} opacity={0.4} />)}
  <path d="M-56 0 L-56 -70 Q0 -110 56 -70 L56 0Z" fill={P.dark} />
  <g transform="translate(0 0) scale(1.1)">{flames()}</g>
</g>;
const altar: Piece = () => <g>
  {[0, 1, 2].map(r => [0, 1, 2, 3].slice(0, 4 - r).map(i => <path key={r + "" + i} d="M-22 0 Q-24 -24 0 -26 Q24 -24 22 0Z" fill={(r + i) % 2 ? P.stone : P.stone2} transform={`translate(${-48 + i * 32 + r * 16} ${-r * 24})`} />))}
  <g transform="translate(0 -68) scale(0.9)">{flames()}</g>
</g>;
const bars: Piece = () => <g>
  <rect x={-80} y={-170} width={160} height={170} fill={P.stone2} />
  <rect x={-50} y={-140} width={100} height={90} fill={P.night} />
  {[-36, -12, 12, 36].map(x => <rect key={x} x={x - 4} y={-140} width={8} height={90} fill={P.dark} />)}
</g>;
const door: Piece = () => <g>
  <rect x={-60} y={-170} width={120} height={170} fill={P.sand3} />
  <path d="M-40 0 L-40 -130 Q0 -160 40 -130 L40 0Z" fill={P.brown} />
  <circle cx={26} cy={-62} r={5} fill={P.gold} />
</g>;
const handOnWall: Piece = () => <g>
  <rect x={-120} y={-170} width={240} height={170} fill={P.cream} />
  {[[-96, -124], [-66, -120], [-36, -128], [-6, -118], [-90, -84], [-58, -88], [-28, -82]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l10 -14 l6 18 l8 -10`} stroke={P.dark} strokeWidth={5} fill="none" strokeLinecap="round" />)}
  <g transform="translate(46 -70) rotate(-28)" fill={P.gold2}>
    <rect x={-4} y={-58} width={12} height={40} rx={6} />
    <rect x={10} y={-50} width={11} height={34} rx={5.5} />
    <rect x={23} y={-44} width={10} height={30} rx={5} />
    <rect x={35} y={-36} width={9} height={24} rx={4.5} />
    <path d="M-6 -24 Q-8 10 18 14 Q42 12 44 -16 L44 -26 L-6 -26Z" />
    <path d="M-6 -6 Q-26 -14 -30 -30 Q-22 -34 -10 -20Z" />
    <path d="M6 14 L30 14 L34 52 L2 52Z" fill={P.gold} />
  </g>
  <circle cx={26} cy={-128} r={7} fill={P.gold2} opacity={0.5} />
</g>;

// ---------- Things ----------
const boat: Piece = () => <g>
  <path d="M-110 -30 L110 -30 Q90 10 0 12 Q-90 10 -110 -30Z" fill={P.brown} />
  <rect x={-4} y={-150} width={8} height={122} fill={P.dark} />
  <path d="M6 -146 Q60 -100 6 -40Z" fill={P.cream} />
</g>;
const waves: Piece = ({ c = P.water2 } = {}) => <path d="M-200 0 L-200 -20 Q-175 -44 -150 -20 Q-125 4 -100 -20 Q-75 -44 -50 -20 Q-25 4 0 -20 Q25 -44 50 -20 Q75 4 100 -20 Q125 -44 150 -20 Q175 4 200 -20 L200 0Z" fill={c} />;
const chariot: Piece = () => <g>
  <path d="M-70 -50 L40 -50 L60 -100 L-50 -96Z" fill={P.flame} />
  <circle cx={-20} cy={-30} r={30} fill="none" stroke={P.gold} strokeWidth={8} />
  {[0, 45, 90, 135].map(a => <rect key={a} x={-2} y={-28} width={4} height={56} fill={P.gold} transform={`translate(-20 -30) rotate(${a})`} />)}
</g>;
const cloak: Piece = ({ c = P.robe } = {}) => <g transform="rotate(-8)">
  <path d="M-18 -110 Q0 -100 18 -110 L52 -98 L86 -54 L66 -42 L44 -66 L56 0 Q0 10 -56 0 L-44 -66 L-66 -42 L-86 -54 L-52 -98Z" fill={c} />
  <path d="M-18 -110 Q0 -100 18 -110 L6 -82 L-6 -82Z" fill={P.dark} opacity={0.55} />
  <path d="M-30 -80 Q-34 -40 -30 -4 M30 -80 Q34 -40 30 -4" stroke={P.dark} strokeWidth={3} opacity={0.3} fill="none" />
  <path d="M-56 0 Q0 10 56 0 L57 -9 Q0 1 -57 -9Z" fill={P.gold} />
  <path d="M86 -54 L66 -42 L62 -48 L82 -60Z M-86 -54 L-66 -42 L-62 -48 L-82 -60Z" fill={P.gold} />
</g>;
const bird: Piece = ({ c = P.sand4 } = {}) => <g>
  <path d="M-34 -6 Q-18 -30 0 -8 Q18 -30 34 -6 Q16 -16 0 2 Q-16 -16 -34 -6Z" fill={c} />
  <ellipse cx={0} cy={-2} rx={8} ry={6} fill={c} />
  <ellipse cx={6} cy={12} rx={9} ry={5} fill={P.sand2} />
</g>;
const cup: Piece = () => <g>
  <path d="M-30 -80 L30 -80 Q30 -40 4 -34 L4 -10 L20 0 L-20 0 L-4 -10 L-4 -34 Q-30 -40 -30 -80Z" fill={P.gold} />
  <ellipse cx={0} cy={-80} rx={30} ry={6} fill={P.gold2} />
</g>;
const jar: Piece = ({ c = P.stone } = {}) => <path d="M-24 0 Q-36 -40 -20 -64 L-14 -74 L14 -74 L20 -64 Q36 -40 24 0Z" fill={c} />;
const perfume: Piece = () => <g>
  <path d="M-20 0 Q-34 -40 -10 -62 L-8 -78 L8 -78 L10 -62 Q34 -40 20 0Z" fill={P.white} />
  <rect x={-10} y={-90} width={20} height={12} rx={3} fill={P.sand3} />
</g>;
const coins: Piece = () => <g>
  <path d="M-40 0 Q-56 -40 -20 -56 L-26 -70 L26 -70 L20 -56 Q56 -40 40 0Z" fill={P.sand4} />
  <path d="M-24 -58 Q0 -50 24 -58" stroke={P.dark} strokeWidth={4} fill="none" />
  {[[56, -6], [78, -4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#c9cdd1" stroke="#9aa0a6" strokeWidth={2} />)}
</g>;
const table: Piece = () => <g>
  <rect x={-100} y={-60} width={200} height={14} fill={P.brown} />
  <rect x={-90} y={-46} width={12} height={46} fill={P.dark} /><rect x={78} y={-46} width={12} height={46} fill={P.dark} />
</g>;
const basket: Piece = ({ c } = {}) => <g>
  <path d="M-46 -40 L46 -40 L36 0 L-36 0Z" fill={P.sand3} />
  {[-30, -18, -6].map(y => <rect key={y} x={-44} y={y} width={88} height={3} fill={P.brown} opacity={0.5} />)}
  {c === "full" && <g><ellipse cx={-14} cy={-46} rx={22} ry={12} fill="#d39a52" /><path d="M8 -44 Q26 -58 44 -46 L54 -54 L52 -38 L44 -42 Q26 -32 8 -44Z" fill={P.water2} /></g>}
</g>;
const bread: Piece = () => <g>{[-26, 26].map(x => <g key={x}><ellipse cx={x} cy={-14} rx={26} ry={14} fill="#d39a52" /><path d={`M${x - 12} -20 l6 -6 M${x} -22 l6 -6 M${x + 12} -20 l6 -6`} stroke="#a86f2d" strokeWidth={3} /></g>)}</g>;
const sword: Piece = () => <g transform="rotate(-30)">
  <path d="M-4 -150 L0 -164 L4 -150 L4 -30 L-4 -30Z" fill="#c9cdd1" />
  <rect x={-20} y={-32} width={40} height={8} rx={3} fill={P.gold} />
  <rect x={-4} y={-24} width={8} height={24} fill={P.brown} />
</g>;
const torch: Piece = () => <g>
  <rect x={-5} y={-90} width={10} height={90} fill={P.brown} />
  <g transform="translate(0 -88) scale(0.45)">{flames()}</g>
</g>;
const cross: Piece = ({ c = P.dark } = {}) => <g>
  <rect x={-6} y={-150} width={12} height={150} fill={c} />
  <rect x={-40} y={-118} width={80} height={10} fill={c} />
</g>;
const linen: Piece = () => <path d="M-60 0 L-50 -30 Q0 -40 50 -30 L60 0Z" fill={P.white} />;
const chains: Piece = () => <g>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={-50 + i * 20} cy={-10 - (i % 2) * 4} rx={12} ry={7} fill="none" stroke={P.stone2} strokeWidth={5} />)}</g>;
const notes: Piece = () => <g fill={P.dark}>
  <path d="M-20 -10 L-20 -70 L10 -80 L10 -20" stroke={P.dark} strokeWidth={5} fill="none" />
  <ellipse cx={-26} cy={-10} rx={10} ry={7} /><ellipse cx={4} cy={-20} rx={10} ry={7} />
  <path d="M40 -40 L40 -100" stroke={P.dark} strokeWidth={5} /><ellipse cx={34} cy={-40} rx={10} ry={7} />
</g>;
const bow: Piece = () => <g>
  <path d="M-10 -120 Q50 -60 -10 0" stroke={P.brown} strokeWidth={8} fill="none" />
  <path d="M-10 -120 L-10 0" stroke={P.cream} strokeWidth={2} />
  {[-24, 0].map(o => <g key={o} transform={`translate(${40 + o} -10) rotate(-70)`}><rect x={-2} y={-90} width={4} height={90} fill={P.dark} /><path d="M-7 -90 L0 -104 L7 -90Z" fill={P.stone2} /></g>)}
</g>;
const cloth: Piece = () => <g>
  <rect x={-50} y={-70} width={100} height={70} rx={6} fill={P.purple} />
  <path d="M-50 -70 Q-30 -40 -50 0" stroke="#8e5a9d" strokeWidth={6} fill="none" />
  <rect x={-50} y={-80} width={100} height={14} rx={7} fill="#5a3266" />
</g>;
const sling: Piece = () => <g>
  <path d="M-34 -30 Q-80 -110 -120 -40 Q-130 -14 -110 -4" stroke={P.brown} strokeWidth={7} fill="none" strokeLinecap="round" />
  <path d="M34 -30 Q90 -100 130 -20" stroke={P.brown} strokeWidth={7} fill="none" strokeLinecap="round" />
  <path d="M-40 -30 Q0 6 40 -30 Q0 -56 -40 -30Z" fill="#9b6037" />
  <path d="M-30 -30 Q0 -6 30 -30" stroke="#f1d7a8" strokeWidth={2.5} strokeDasharray="5 5" fill="none" />
</g>;
const giant: Piece = () => <g fill={P.sand4}>
  <rect x={-34} y={-90} width={22} height={90} rx={6} /><rect x={12} y={-90} width={22} height={90} rx={6} />
  <path d="M-48 -84 L-56 -176 Q0 -200 56 -176 L48 -84Z" />
  <path d="M-56 -176 L-80 -100 L-64 -96 L-44 -150Z" /><path d="M56 -176 L80 -100 L64 -96 L44 -150Z" />
  <rect x={-50} y={-104} width={100} height={14} fill={P.brown} />
  <circle cx={0} cy={-206} r={24} />
  {face(0, -204, 22, true)}
  <path d="M-28 -206 Q-26 -242 0 -244 Q26 -242 28 -206Z" fill={P.stone2} />
  <path d="M-4 -244 L4 -244 L2 -262 L-2 -262Z" fill={P.red} />
  <rect x={86} y={-280} width={7} height={280} fill={P.brown} transform="rotate(4)" />
  <path d="M84 -280 L90 -306 L96 -280Z" fill={P.stone2} transform="rotate(4)" />
</g>;
const horn: Piece = () => <g>
  <path d="M-60 -60 Q-30 -40 10 -30 L20 -16 Q-30 -10 -66 -50Z" fill={P.gold} />
  <path d="M18 -20 Q26 0 22 14" stroke={P.gold2} strokeWidth={6} fill="none" />
</g>;
const staff: Piece = () => <path d="M0 0 L6 -150 Q8 -176 28 -176 Q44 -174 42 -156" stroke={P.brown} strokeWidth={8} fill="none" strokeLinecap="round" />;

export const PIECES: Record<string, Piece> = {
  figure, kneeling, lying, crowd, angel, baby, crown, scepter, scroll, lamp, star, moon, sun, cloud, rays, tablet,
  rocks, grass, palm, olive, tree, lily, lion, camel, rooster, snake, bones, whirl, lightning, flames,
  columns, house, gate, wall, tower, cave, tomb, furnace, altar, bars, door, handOnWall,
  boat, waves, chariot, cloak, bird, cup, jar, perfume, coins, table, basket, bread, sword, torch, cross, linen, chains, notes, bow, cloth,
  sling, giant, horn, staff,
};

// ---------- Backdrops (viewBox 800 x 400) ----------
export type Backdrop = "desert" | "hills" | "night" | "sea" | "river" | "city" | "palace" | "mountain" | "garden" | "storm";
const hillsLayers = (cols: string[], base = 200) => cols.map((c, i) => <path key={i} d={`M0 ${base + i * 40} Q${120 + i * 60} ${base - 50 + i * 38} ${300 + i * 30} ${base + 6 + i * 40} T${620 - i * 20} ${base - 6 + i * 40} T800 ${base + 10 + i * 34} V400 H0Z`} fill={c} filter="url(#paperDrop)" />);

export const backdrop = (kind: Backdrop, night: boolean): React.ReactElement => {
  const sky = night ? <rect width={800} height={400} fill={P.night} /> : <rect width={800} height={400} fill={P.sky} />;
  const stars = night ? [[90, 60], [210, 40], [330, 90], [470, 50], [600, 80], [720, 40], [150, 130], [540, 140], [680, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill={P.cream} opacity={0.8} />) : null;
  switch (kind) {
    case "sea": case "storm": return <g>{sky}{stars}
      {kind === "storm" && <rect width={800} height={400} fill={P.night2} />}
      {hillsLayers(night || kind === "storm" ? [P.night3] : [P.sand2], 210)}
      {[0, 1, 2].map(i => <g key={i} transform={`translate(400 ${300 + i * 40}) scale(2.1 ${1 + i * 0.1})`} filter="url(#paperDrop)">{waves({ c: [P.water, P.water2, P.water3][i] })}</g>)}
    </g>;
    case "river": return <g>{sky}{stars}{hillsLayers(night ? [P.night2, P.night3] : [P.sand2, P.green2], 220)}
      <path d="M0 330 Q200 300 400 330 T800 320 V370 Q600 390 400 365 T0 375Z" fill={P.water} filter="url(#paperDrop)" />
      <path d="M0 370 Q200 360 400 380 T800 370 V400 H0Z" fill={night ? P.night3 : P.sand3} filter="url(#paperDrop)" />
    </g>;
    case "mountain": return <g>{sky}{stars}
      <path d="M120 400 L380 70 L470 170 L520 120 L760 400Z" fill={night ? P.night2 : P.sand3} filter="url(#paperDrop)" />
      <path d="M380 70 L330 135 L372 125 L400 150 L430 118Z" fill={P.cream} />
      {hillsLayers(night ? [P.night3] : [P.sand2, P.sand], 300)}
    </g>;
    case "city": return <g>{sky}{stars}{hillsLayers(night ? [P.night2] : [P.sand2], 200)}
      {[[60, 150], [160, 120], [260, 160], [560, 130], [660, 110], [740, 150]].map(([x, h], i) => <rect key={i} x={x} y={300 - h} width={90} height={h} fill={night ? P.night3 : P.sand3} filter="url(#paperDrop)" />)}
      {hillsLayers(night ? [P.night3] : [P.sand], 320)}
    </g>;
    case "palace": return <g><rect width={800} height={400} fill={night ? P.night2 : "#ead2a6"} />
      {[100, 300, 500, 700].map(x => <path key={x} d={`M${x - 70} 400 L${x - 70} 150 Q${x} 60 ${x + 70} 150 L${x + 70} 400Z`} fill={night ? P.night3 : P.sand2} filter="url(#paperDrop)" />)}
      <rect y={330} width={800} height={70} fill={night ? P.night3 : P.sand3} filter="url(#paperDrop)" />
    </g>;
    case "garden": return <g>{sky}{stars}{hillsLayers([P.night2, P.night3], 240)}</g>;
    case "night": return <g>{sky}{stars}{hillsLayers([P.night2, P.night3], 250)}</g>;
    case "hills": return <g>{sky}{stars}{hillsLayers(night ? [P.night2, P.night3] : [P.sand2, P.green2, P.green], 180)}</g>;
    default: return <g>{sky}{stars}{hillsLayers(night ? [P.night2, P.night3] : [P.sand2, P.sand3, P.sand], 170)}</g>;
  }
};

// [piece, x, y, scale, flipX?, colour?]
export type Placed = [string, number, number, number, boolean?, string?];
export type Scene = { bg: Backdrop; night?: boolean; items: Placed[] };

/**
 * Hand-planned scenes for the question bank, keyed by puzzle id. Each one
 * hints at the story without showing the answer (no counts, no answer person).
 */
export const SCENES: Record<string, Scene> = {
  "david-goliath-stone": { bg: "desert", items: [["giant", 600, 330, 0.9], ["sling", 300, 360, 1.6], ["rocks", 200, 385, 1], ["rocks", 660, 390, 0.8], ["grass", 120, 380, 1]] },
  "samuel-anoints-david": { bg: "hills", items: [["horn", 260, 250, 1.5], ["staff", 420, 390, 1.3], ["crown", 560, 340, 1.1], ["grass", 120, 390, 1.2]] },
  "david-jonathan-friend": { bg: "hills", items: [["figure", 330, 360, 1.3], ["figure", 470, 360, 1.3, true, P.robe2], ["bow", 640, 380, 1.2], ["crown", 160, 380, 0.9], ["grass", 740, 390, 1]] },
  "solomon-asks-wisdom": { bg: "palace", night: true, items: [["rays", 400, 40, 1.1], ["star", 400, 70, 0.8], ["lying", 420, 380, 1.3], ["crown", 230, 385, 0.8], ["lamp", 620, 385, 1.1]] },
  "queen-sheba-solomon": { bg: "desert", items: [["camel", 230, 360, 1.4], ["camel", 380, 370, 1.1], ["palm", 640, 385, 1.2], ["jar", 520, 390, 1, false, P.gold], ["sun", 690, 90, 0.9]] },
  "elijah-fed-ravens": { bg: "river", items: [["cave", 610, 360, 1], ["kneeling", 610, 345, 0.9], ["bird", 300, 130, 1.3], ["bird", 440, 90, 1], ["bread", 330, 380, 1.2], ["rocks", 170, 390, 1.2], ["grass", 450, 392, 1]] },
  "elijah-mount-carmel": { bg: "mountain", items: [["altar", 400, 370, 1.6], ["crowd", 160, 395, 0.9], ["figure", 640, 390, 1.1]] },
  "elisha-double-portion": { bg: "river", items: [["figure", 220, 345, 1.2], ["figure", 600, 345, 1.2, true, P.robe2], ["cloak", 410, 250, 0.9], ["whirl", 640, 150, 0.6]] },
  "elijah-whirlwind": { bg: "hills", items: [["whirl", 420, 250, 1.5], ["chariot", 560, 160, 1.1], ["cloak", 240, 385, 1.1], ["cloud", 180, 110, 1]] },
  "naaman-seven-washes": { bg: "river", items: [["figure", 400, 355, 1.3, false, P.robe2], ["chariot", 650, 360, 1.1], ["palm", 140, 380, 1.1]] },
  "esther-queen-persia": { bg: "palace", items: [["crown", 400, 230, 1.6], ["scepter", 560, 380, 1.4], ["cloth", 250, 385, 1.1]] },
  "nehemiah-rebuild-wall": { bg: "city", items: [["wall", 420, 385, 1.6], ["figure", 160, 380, 1.1], ["rocks", 650, 392, 1.1]] },
  "daniel-lions-den": { bg: "night", items: [["cave", 400, 395, 1.9], ["lion", 260, 385, 1.2], ["lion", 560, 385, 1.1, true], ["moon", 680, 90, 1.2]] },
  "belshazzar-writing-wall": { bg: "palace", night: true, items: [["handOnWall", 400, 270, 1.3], ["table", 400, 390, 1.6], ["cup", 300, 315, 0.8], ["lamp", 520, 330, 0.9]] },
  "daniel-interprets-writing": { bg: "palace", night: true, items: [["handOnWall", 380, 270, 1.3], ["scroll", 600, 385, 1.2], ["lamp", 180, 385, 1.2]] },
  "three-men-fiery-furnace": { bg: "palace", items: [["furnace", 400, 390, 1.5], ["crown", 660, 390, 0.9], ["flames", 160, 390, 0.8]] },
  "ezekiel-dry-bones": { bg: "desert", items: [["bones", 250, 380, 1.5], ["bones", 560, 385, 1.3], ["sun", 650, 100, 0.8], ["rocks", 700, 392, 1]] },
  "gabriel-mary-message": { bg: "hills", items: [["house", 240, 385, 1.4], ["rays", 520, 60, 1], ["angel", 520, 330, 1.1], ["lily", 680, 392, 1.3], ["lily", 720, 394, 1]] },
  "shepherds-birth-announcement": { bg: "hills", night: true, items: [["rays", 400, 60, 1.2], ["angel", 400, 250, 1.1], ["flames", 200, 392, 0.5], ["rocks", 200, 396, 0.8], ["palm", 680, 390, 1]] },
  "wise-men-gifts": { bg: "desert", night: true, items: [["star", 520, 90, 1.5], ["house", 520, 380, 1.4], ["camel", 220, 380, 1.2], ["palm", 700, 390, 1]] },
  "simeon-baby-jesus": { bg: "palace", items: [["columns", 400, 395, 1.4], ["baby", 400, 300, 1.5], ["lamp", 160, 390, 1]] },
  "jesus-temptation-forty": { bg: "desert", items: [["rocks", 260, 380, 1.8], ["rocks", 560, 385, 1.4], ["sun", 620, 110, 1], ["grass", 400, 392, 1]] },
  "jesus-first-miracle-cana": { bg: "palace", items: [["jar", 220, 390, 1.6], ["jar", 330, 392, 1.4], ["cup", 560, 340, 1.2], ["table", 560, 395, 1.3]] },
  "matthew-tax-collector": { bg: "city", items: [["table", 400, 390, 1.6], ["coins", 360, 320, 1], ["scroll", 470, 325, 0.8], ["palm", 690, 390, 1]] },
  "five-loaves-two-fish": { bg: "hills", items: [["crowd", 400, 380, 1.4], ["basket", 650, 392, 1.1], ["grass", 150, 395, 1.2]] },
  "boy-five-loaves": { bg: "hills", items: [["crowd", 230, 330, 0.8], ["basket", 520, 392, 1.5, false, "full"], ["grass", 700, 395, 1.2]] },
  "jesus-asleep-boat": { bg: "storm", items: [["boat", 400, 320, 1.5], ["lightning", 640, 160, 1], ["cloud", 200, 90, 1.2], ["cloud", 620, 70, 1]] },
  "nain-widows-son": { bg: "hills", items: [["gate", 420, 380, 1.4], ["crowd", 400, 395, 0.9], ["tree", 680, 390, 1]] },
  "bartimaeus-roadside": { bg: "desert", items: [["kneeling", 340, 385, 1.2, false, P.robe3], ["cloak", 470, 392, 0.9], ["staff", 560, 392, 1], ["palm", 160, 390, 1.3], ["palm", 690, 390, 1.1]] },
  "lazarus-four-days": { bg: "hills", items: [["tomb", 420, 390, 1.6], ["olive", 160, 390, 1], ["linen", 650, 392, 1]] },
  "mary-perfume-feet": { bg: "palace", night: true, items: [["perfume", 400, 360, 1.8], ["table", 400, 395, 1.4], ["lamp", 600, 340, 1]] },
  "judas-thirty-silver": { bg: "palace", night: true, items: [["coins", 400, 370, 1.6], ["torch", 200, 390, 1.3], ["torch", 620, 390, 1.3]] },
  "peter-three-denials": { bg: "city", night: true, items: [["rooster", 560, 380, 1.6], ["flames", 260, 390, 1], ["rocks", 260, 395, 1]] },
  "malchus-cut-ear": { bg: "garden", night: true, items: [["olive", 170, 390, 1.4], ["olive", 650, 390, 1.3], ["sword", 400, 360, 1.3], ["torch", 520, 390, 1]] },
  "golgotha-crucifixion": { bg: "hills", night: true, items: [["cross", 400, 280, 1.2], ["cross", 300, 290, 0.9], ["cross", 500, 290, 0.9], ["cloud", 650, 90, 1]] },
  "joseph-arimathea-burial": { bg: "hills", items: [["tomb", 450, 390, 1.5], ["linen", 200, 390, 1.3], ["olive", 700, 390, 0.9]] },
  "thomas-resurrection-doubt": { bg: "palace", night: true, items: [["door", 400, 395, 1.5], ["lamp", 200, 390, 1.2], ["lamp", 620, 390, 1.1]] },
  "peter-pentecost-sermon": { bg: "city", items: [["crowd", 400, 395, 1.4], ["flames", 300, 150, 0.4], ["flames", 420, 130, 0.4], ["flames", 540, 150, 0.4]] },
  "pentecost-tongues-fire": { bg: "palace", items: [["whirl", 400, 220, 1.4], ["crowd", 400, 395, 1.3]] },
  "stephen-stoned": { bg: "city", items: [["columns", 560, 395, 1.1], ["rocks", 240, 385, 1.6], ["rays", 200, 90, 0.8]] },
  "saul-damascus-light": { bg: "desert", items: [["rays", 420, 60, 1.5], ["lying", 400, 385, 1.2], ["gate", 680, 390, 0.8]] },
  "philip-ethiopian-baptism": { bg: "river", items: [["chariot", 560, 360, 1.5], ["scroll", 300, 360, 1.1], ["palm", 140, 380, 1.1]] },
  "lydia-purple-cloth": { bg: "river", items: [["cloth", 330, 380, 1.6], ["cloth", 480, 385, 1.2], ["house", 660, 360, 0.9]] },
  "paul-silas-prison-song": { bg: "night", items: [["bars", 380, 390, 1.5], ["notes", 600, 230, 1.3], ["chains", 380, 395, 1.2], ["moon", 660, 80, 1]] },
  "eutychus-window-fall": { bg: "city", night: true, items: [["tower", 400, 395, 1.3], ["lamp", 600, 390, 1.2], ["moon", 160, 90, 1.1]] },
  "paul-malta-shipwreck": { bg: "storm", items: [["boat", 330, 320, 1.4], ["snake", 640, 385, 1.2], ["rocks", 640, 395, 1.4], ["lightning", 560, 150, 0.9]] },
  "revelation-seven-churches": { bg: "sea", items: [["scroll", 400, 260, 2], ["rays", 400, 60, 1], ["rocks", 650, 330, 1.4]] },
};

/** Question-only keyword fallback for any puzzle without a planned scene. Answer choices are never read. */
const RULES: [RegExp, Scene][] = [
  [/lion/i, SCENES["daniel-lions-den"]],
  [/storm|boat|ship|sea|fish/i, { bg: "sea", items: [["boat", 400, 320, 1.5], ["cloud", 200, 90, 1]] }],
  [/star|born|birth|manger|shepherd|angel|wise men|magi/i, { bg: "hills", night: true, items: [["star", 400, 100, 1.5], ["house", 400, 385, 1.3], ["palm", 660, 390, 1]] }],
  [/mount|mountain/i, { bg: "mountain", items: [["altar", 400, 375, 1.4]] }],
  [/king|queen|throne|crown|palace/i, { bg: "palace", items: [["crown", 400, 230, 1.6], ["scepter", 560, 380, 1.2]] }],
  [/tomb|died|dead|raise|grave/i, { bg: "hills", items: [["tomb", 420, 390, 1.6], ["olive", 160, 390, 1]] }],
  [/prison|jail|chain/i, { bg: "night", items: [["bars", 400, 390, 1.5], ["chains", 400, 395, 1.2]] }],
  [/river|baptiz|wash|water/i, { bg: "river", items: [["figure", 400, 355, 1.2], ["palm", 160, 380, 1.1]] }],
  [/wall|city|gate|jericho|jerusalem/i, { bg: "city", items: [["gate", 400, 385, 1.5]] }],
  [/bread|loaves|food|manna|eat|feast|wine/i, { bg: "hills", items: [["basket", 400, 390, 1.8, false, "full"], ["jar", 600, 392, 1.1]] }],
  [/fire|flame|furnace|burning/i, { bg: "desert", items: [["flames", 400, 380, 1.6]] }],
  [/cross|crucif/i, { bg: "hills", night: true, items: [["cross", 400, 300, 1.2]] }],
  [/garden|tree|fruit/i, { bg: "hills", items: [["tree", 400, 390, 1.6], ["snake", 520, 392, 1]] }],
  [/ark|flood|rain|rainbow/i, { bg: "sea", items: [["boat", 400, 320, 1.6], ["cloud", 620, 80, 1]] }],
];
const DEFAULT_SCENE: Scene = { bg: "desert", items: [["scroll", 400, 300, 1.8], ["lamp", 600, 385, 1.2], ["palm", 160, 390, 1.1], ["star", 620, 100, 0.8]] };

const SKY_PIECES = new Set(["bird", "star", "moon", "sun", "cloud", "rays", "whirl", "lightning", "chariot", "handOnWall", "columns", "tower", "cave", "tomb", "furnace", "gate", "wall", "bars", "door", "crowd", "flames"]);

export const sceneFor = (key: string | undefined, question: string): Scene =>
  (key && SCENES[key]) || RULES.find(([re]) => re.test(question))?.[1] || DEFAULT_SCENE;

/** Paper-cutout illustration panel. Pieces pop up with a short spring, then sway gently. */
export const PaperIllustration: React.FC<{ scene: Scene; t: number; pop: number }> = ({ scene, t, pop }) => {
  const night = !!scene.night || scene.bg === "night" || scene.bg === "garden";
  return <svg viewBox="0 0 800 400" width="100%" height="100%" preserveAspectRatio="xMidYMax slice" style={{ display: "block" }}>
    <defs>
      <filter id="paperDrop" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="2" dy="5" stdDeviation="3.5" floodColor="#3a2414" floodOpacity="0.35" />
      </filter>
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.55 0" />
      </filter>
      <radialGradient id="paperVignette" cx="50%" cy="45%" r="70%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#2a160a" stopOpacity="0.28" /></radialGradient>
    </defs>
    <g transform={`translate(${Math.sin(t * 0.5) * 4} 0)`}>{backdrop(scene.bg, night)}</g>
    {!night && !["palace", "storm"].includes(scene.bg) && !scene.items.some(([n]) => n === "cloud") && <g filter="url(#paperDrop)">
      <g transform={`translate(${150 + Math.sin(t * 0.4) * 10} 70) scale(0.8)`}>{cloud()}</g>
      <g transform={`translate(${560 + Math.sin(t * 0.3 + 1) * 10} 50) scale(0.6)`}>{cloud()}</g>
    </g>}
    {scene.items.map(([name, x, y, s, flip, colour], i) => {
      const piece = PIECES[name];
      if (!piece) return null;
      const p = Math.max(0, Math.min(1, pop * 1.25 - i * 0.12));
      // Spring-like pop: starts at 0.9, overshoots slightly, settles at 1. Always visible.
      const popScale = 0.9 + 0.1 * p + 0.06 * Math.sin(p * Math.PI);
      const sway = Math.sin(t * 1.3 + i * 1.7) * 1.4;
      const k = SKY_PIECES.has(name) ? 1.15 : 1.45; // pieces read larger in the card than on the 800x400 plan
      return <g key={i} transform={`translate(${x} ${y}) rotate(${sway}) scale(${(flip ? -1 : 1) * s * k * popScale} ${s * k * popScale})`} filter="url(#paperDrop)">
        {piece(colour ? (name === "basket" ? { c: colour } : { c: colour }) : undefined)}
      </g>;
    })}
    <rect width={800} height={400} filter="url(#paperGrain)" opacity={0.22} />
    <rect width={800} height={400} fill="url(#paperVignette)" />
  </svg>;
};
