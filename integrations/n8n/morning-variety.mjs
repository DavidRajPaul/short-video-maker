// Morning prayer variety: rotating themes, recent-title memory and theme-matched footage terms.
// Applied to the live daily workflow by wrapping three existing Code nodes. The original node code
// runs unchanged inside the wrapper; the wrapper only post-processes its output and never throws.

export const TOKEN = "[[GRACE_VARIETY]]";
export const PROMPT_ANCHOR = "Use a distinctive 3–7 word emotional headline.";

// Order matters: the first run (13 Dec 2026) takes index 0, then one theme per day.
// Thirty themes means no theme repeats for thirty mornings.
export const THEMES = [
  { title: "Making Room at the Table", alt: "A Seat for the Lonely", angle: "noticing someone who will be alone this season and inviting them in", terms: ["family dinner table", "friends sharing meal", "candle dinner"], season: true, off: { title: "Making Room at the Table", alt: "A Seat for the Lonely", angle: "noticing someone who will eat alone today and inviting them in", terms: ["family dinner table", "friends sharing meal", "kitchen table morning"] } },
  { title: "Behind Before Monday Begins", alt: "Grace for an Unready Week", angle: "the week has not started and you already feel behind, and God meets you there", terms: ["calendar planner desk", "morning coffee window", "person writing notebook"] },
  { title: "When Prayer Feels Dry", alt: "Praying Without Feelings", angle: "praying even when the words feel empty and God feels quiet", terms: ["woman praying quietly", "empty church pews", "hands folded prayer"] },
  { title: "Scrolling Into Comparison", alt: "Worth Beyond the Screen", angle: "the phone makes you feel behind everyone, but your worth is in Christ", terms: ["person scrolling phone", "woman looking out window", "putting phone down"] },
  { title: "Waiting Isn't Wasted", alt: "Advent Patience", angle: "waiting in Advent as making room for Christ", terms: ["advent candles", "lit candle dark", "window snow evening"], season: true, off: { title: "Waiting Isn't Wasted", alt: "God Works in the Waiting", angle: "a long wait that feels pointless and trusting God is still at work", terms: ["sunrise slow clouds", "woman waiting bench", "seedling growing soil"] } },
  { title: "The Word I Said Too Fast", alt: "Making a Sharp Word Right", angle: "a sharp word from yesterday and the grace to apologise", terms: ["two friends talking", "handshake reconciliation", "coffee conversation"] },
  { title: "Rest Without Guilt", alt: "A Slower Saturday", angle: "taking a slower day as a gift from God, not a failure", terms: ["reading book armchair", "slow morning tea", "relaxing by window"] },
  { title: "Joy That Isn't Pretending", alt: "Honest Joy in Hard Seasons", angle: "real joy in a hard season, without pretending everything is fine", terms: ["smiling woman sunlight", "children playing snow", "christmas lights bokeh"], season: true, off: { title: "Joy That Isn't Pretending", alt: "Honest Joy in Hard Seasons", angle: "real joy in a hard season, without pretending everything is fine", terms: ["smiling woman sunlight", "children playing park", "friends laughing outdoors"] } },
  { title: "A Bill You Can't Pay Yet", alt: "Trust Over the Budget", angle: "an unexpected expense and trusting God with provision, with no promise of wealth", terms: ["person reading letter", "calculator kitchen table", "thoughtful man window"] },
  { title: "Caring for an Aging Parent", alt: "Strength for the Caregiver", angle: "the tiredness and love of caring for an elderly parent", terms: ["elderly hands holding", "senior woman smiling", "caregiver helping elderly"] },
  { title: "Grief at Christmas", alt: "An Empty Chair This Season", angle: "missing someone who has died during a festive season", terms: ["candle memorial", "empty chair window", "christmas ornament close"], season: true, off: { title: "Missing Someone Today", alt: "An Empty Chair at Home", angle: "missing someone who has died and bringing that ache to God", terms: ["candle memorial", "empty chair window", "old family photo"] } },
  { title: "A Child Far From Home", alt: "Praying for an Absent Child", angle: "a parent praying for a son or daughter living far away", terms: ["airport goodbye hug", "video call family", "mother looking photo"] },
  { title: "Gratitude for Small Things", alt: "Thanks for Ordinary Gifts", angle: "thanking God for one small ordinary gift noticed today", terms: ["coffee steam morning", "flowers on table", "bread on kitchen counter"] },
  { title: "Serving When Tired", alt: "Love on an Empty Tank", angle: "serving others well when your own strength feels low", terms: ["volunteers serving meal", "nurse walking hallway", "hands helping"] },
  { title: "The Hospital Waiting Room", alt: "Near a Sick Loved One", angle: "sitting with a sick loved one and asking for peace, not promising healing", terms: ["hospital corridor", "holding hands bedside", "window light quiet"] },
  { title: "A Mistake at Work", alt: "After I Got It Wrong", angle: "owning a mistake at work with honesty and without shame", terms: ["office desk laptop", "colleagues meeting", "man thinking office"] },
  { title: "Parenting on Little Sleep", alt: "Patience for Tired Parents", angle: "a parent losing patience after a short night", terms: ["parent child morning", "baby sleeping crib", "mother hugging child"] },
  { title: "A Quiet Act of Kindness", alt: "Kindness No One Sees", angle: "doing one hidden good thing today without needing credit", terms: ["helping neighbor groceries", "holding door open", "volunteer giving food"] },
  { title: "Choosing Between Two Roads", alt: "Wisdom for a Decision", angle: "a decision with no clear answer and asking God for wisdom", terms: ["forest path fork", "person walking road", "map planning table"] },
  { title: "The Long Commute Alone", alt: "Company on the Road", angle: "a lonely commute turned into a quiet conversation with God", terms: ["train window travel", "bus city morning", "driving road sunrise"] },
  { title: "When the Answer Is Delayed", alt: "Still Waiting on God", angle: "a prayer that has not been answered yet", terms: ["clock ticking wall", "woman waiting bench", "sunrise slow clouds"] },
  { title: "Friendship Gone Quiet", alt: "Reaching Out First", angle: "a friendship that drifted and the courage to send the first message", terms: ["old friends photo", "writing letter desk", "two women walking"] },
  { title: "Studying for the Exam", alt: "Peace Before a Test", angle: "a student facing an exam and asking for a clear mind", terms: ["student studying books", "library study desk", "writing exam paper"] },
  { title: "Learning to Say No", alt: "Boundaries With Love", angle: "saying no kindly so you can say yes to what matters", terms: ["calm woman breathing", "closing laptop", "walking park alone"] },
  { title: "A Job Search That Drags On", alt: "Hope Between Jobs", angle: "searching for work and holding onto dignity and hope", terms: ["job interview handshake", "man typing laptop", "city morning street"] },
  { title: "Marriage Under Strain", alt: "Gentleness at Home", angle: "a tense season at home and asking for gentle words", terms: ["couple holding hands", "couple walking together", "home kitchen morning"] },
  { title: "Forgiving Yourself", alt: "Mercy for My Own Failure", angle: "accepting God's mercy for a failure you keep replaying", terms: ["sunrise over field", "person walking beach", "open bible light"] },
  { title: "Fear of the Doctor's Call", alt: "Peace While Waiting for News", angle: "waiting for test results and handing the fear to God", terms: ["phone on table", "woman praying window", "quiet morning light"] },
  { title: "Moving to a New Place", alt: "God in Unfamiliar Streets", angle: "starting over in a new city or home", terms: ["moving boxes home", "new city street", "unpacking boxes"] },
  { title: "Speaking Up for Someone", alt: "Courage to Defend Another", angle: "finding courage to speak up for someone treated unfairly", terms: ["group discussion office", "friends supporting", "community gathering"] },
];

// Morning titles already published (published_videos and PUBLISHED mails, 14 Nov to 12 Dec 2026).
export const SEED_TITLES = [
  "Morning Hope After A Hard Night", "Morning Patience Prayer", "Next Right Step", "Courage for Today",
  "Gratitude in Daily Toil", "Morning Peace Amidst Uncertainty", "Daily Kindness Grace", "Morning Hope",
  "Gratitude in Daily Work", "Peace in Uncertainty", "Morning Kindness", "Morning Mercy", "Morning Patience",
  "Gratitude for Work", "Dawn of Hope", "Morning Peace in Uncertainty", "Kindness To Difficult People",
  "Morning Hope After Hard Night", "Patience Before the Rush", "Courage for the Next Step",
];

export const EPOCH = "2026-12-13"; // index 0 runs on this IST date

// Runtime helpers injected into the n8n Code nodes. Plain JS, no imports.
// v2: the theme comes from the IST date alone (retry-safe, works without static data).
// Static data only keeps title history and a small daily diagnostics log.
export const RUNTIME = String.raw`
const __GV_THEMES=__THEMES__;
const __GV_SEEDS=__SEEDS__;
const __GV_EPOCH=Date.UTC(__EPOCH__);
const __gvNorm=s=>String(s??'').toLowerCase().replace(/^prayer:\s*/,'').replace(/[^a-z0-9 ]/g,' ').replace(/\b(a|an|the|for|of|in|to|my|your|morning|prayer|daily)\b/g,' ').replace(/\s+/g,' ').trim();
const __gvToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const __gvTheme=(date)=>{const [y,m,d]=date.split('-').map(Number);const n=Math.round((Date.UTC(y,m-1,d)-__GV_EPOCH)/86400000);const t=__GV_THEMES[((n%__GV_THEMES.length)+__GV_THEMES.length)%__GV_THEMES.length];const inSeason=m===12||(m===1&&d<=6)||(m===11&&d>=29);return t.season&&!inSeason&&t.off?t.off:t;};
const __gvState=()=>{let sd;try{sd=$getWorkflowStaticData('global');}catch(e){sd={};}if(!sd||typeof sd!=='object')sd={};if(!sd.graceVariety||typeof sd.graceVariety!=='object')sd.graceVariety={recent:[]};const g=sd.graceVariety;if(!Array.isArray(g.recent))g.recent=[];if(!g.diag||typeof g.diag!=='object')g.diag={};return g;};
const __gvDiag=(g,date,patch)=>{g.diag[date]=Object.assign({},g.diag[date],patch);const keys=Object.keys(g.diag).sort();for(const k of keys.slice(0,Math.max(0,keys.length-30)))delete g.diag[k];};
const __gvWindow=(g,date)=>{const [y,m,d]=date.split('-').map(Number);const cut=new Date(Date.UTC(y,m-1,d)-45*86400000).toISOString().slice(0,10);return g.recent.filter(r=>r&&r.date&&r.date!==date&&r.date>=cut);};
const __gvBanned=(g,date)=>[...__GV_SEEDS,...__gvWindow(g,date).map(r=>r.title)].filter(Boolean);
const __gvPlain=v=>v!==null&&typeof v==='object'&&(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype);
const __gvMap=(v,f)=>{if(typeof v==='string')return f(v);if(!__gvPlain(v))return v;if(Array.isArray(v))return v.map(x=>__gvMap(x,f));const o={};for(const k of Object.keys(v))o[k]=__gvMap(v[k],f);return o;};
const __gvItems=out=>Array.isArray(out)?out:[out];
const __gvJson=it=>it&&typeof it==='object'&&it.json&&typeof it.json==='object'?it.json:it;
`;

export function runtimeSource() {
  const [y, m, d] = EPOCH.split("-").map(Number);
  return RUNTIME.replace("__THEMES__", JSON.stringify(THEMES)).replace("__SEEDS__", JSON.stringify(SEED_TITLES)).replace("__EPOCH__", `${y},${m - 1},${d}`);
}

export const MARK = "grace-variety v2";
const wrap = (original, post) =>
  `/* ${MARK} (2026-12-12): original node code runs unchanged below; output post-processed for morning variety. */\n` +
  `const __gvOut = await (async () => {\n${original}\n})();\n` +
  `${runtimeSource()}\n` +
  `try {\n${post}\n} catch (e) { return __gvOut; }\n`;
const guard = (code, label) => { if (code.includes("grace-variety v")) throw Error(label + " node already patched"); };

// 1. Build Gemini Prompt: the anchor sentence gains a token; the wrapper swaps it for today's theme and the banned titles.
export function patchPrompt(code) {
  guard(code, "Prompt");
  if (code.split(PROMPT_ANCHOR).length !== 2) throw Error("Prompt anchor not found exactly once");
  const marked = code.replace(PROMPT_ANCHOR, PROMPT_ANCHOR + " " + TOKEN);
  return wrap(marked, `
if (!JSON.stringify(__gvOut ?? null).includes(${JSON.stringify(TOKEN)})) return __gvOut;
const today = __gvToday(); const t = __gvTheme(today); const g = __gvState();
const banned = [...new Set(__gvBanned(g, today))].slice(-60).join('; ');
const text = "Today's assigned theme: " + t.title + ". Moment: " + t.angle + ". Build the whole prayer around this one everyday moment: open with it and make the prayer's request about it. Use the headline '" + t.title + "' or a fresh 3-7 word headline about this exact moment. Never reuse or closely echo any of these recent titles: " + banned + ". Do not open with Waking up, Honestly, Ugh, Sometimes, It is easy to feel, or a question about feeling overwhelmed. Avoid the recently overused themes of peace in uncertainty, courage for the next step, patience before a busy day, gratitude for work, kindness to difficult people and hope after a hard night unless they are today's assigned theme.";
__gvDiag(g, today, { theme: t.title, prompt: true });
return __gvMap(__gvOut, s => s.split(${JSON.stringify(TOKEN)}).join(text));
`);
}

// Title correction, shared by Parse Script (feeds YouTube, Facebook and Instagram titles) and the Map node (feeds the thumbnail).
// Only acts on a morning item that already has a short_title key; edits title fields only.
const titlePost = (detectFormat) => `
const items = __gvItems(__gvOut);
const j0 = __gvJson(items[0]);
if (!j0 || typeof j0 !== 'object' || !('short_title' in j0)) return __gvOut;
${detectFormat}
if (__gvFormat !== 'morning_prayer') return __gvOut;
const today = __gvToday(); const t = __gvTheme(today); const g = __gvState();
const win = __gvWindow(g, today);
const seen = new Set(__gvBanned(g, today).map(__gvNorm));
const oldTitle = String(j0.short_title ?? '').trim();
const prefix = /^PRAYER:\\s*/i.test(oldTitle) ? 'PRAYER: ' : '';
let title = oldTitle.replace(/^PRAYER:\\s*/i, '').trim();
let changed = false;
if (!title || seen.has(__gvNorm(title))) {
  changed = true;
  const lastUse = x => Math.max(-1, ...win.filter(r => __gvNorm(r.title) === __gvNorm(x)).map(r => Date.parse(r.date)));
  title = !seen.has(__gvNorm(t.title)) ? t.title : !seen.has(__gvNorm(t.alt)) ? t.alt : (lastUse(t.title) <= lastUse(t.alt) ? t.title : t.alt);
}
g.recent = g.recent.filter(r => r && r.date !== today).concat([{ date: today, title, theme: t.title }]).slice(-90);
__gvDiag(g, today, { theme: t.title, title, titleChanged: changed || Boolean(g.diag[today] && g.diag[today].titleChanged) });
if (!changed) return __gvOut;
const next = prefix + title;
for (const it of items) {
  const j = __gvJson(it); if (!j || typeof j !== 'object' || !('short_title' in j)) continue;
  for (const k of Object.keys(j)) if (/title/i.test(k) && typeof j[k] === 'string' && (k === 'short_title' || (oldTitle && j[k].trim() === oldTitle))) j[k] = next;
  if (j.renderConfig && typeof j.renderConfig === 'object' && oldTitle && j.renderConfig.coverTitle === oldTitle) j.renderConfig.coverTitle = next;
}
return __gvOut;
`;

// 2. Map Script to Expressive Adapter: replace a missing or repeated morning title with the theme title, title fields only.
export function patchMap(code) {
  guard(code, "Map");
  return wrap(code, titlePost(`const __gvFormat = j0.format;`));
}

// 2b. Parse Script: the same correction at the source, so post titles and the thumbnail agree.
// Format comes from the item, or from Init Config (the node the Map step reads it from).
export function patchParse(code) {
  guard(code, "Parse");
  return wrap(code, titlePost(`let __gvFormat = j0.format; if (__gvFormat === undefined) { try { __gvFormat = $('Init Config').first().json.format; } catch (e) {} }`));
}

// 3. Expressive Narration Adapter: theme-matched footage term first in every morning scene, three terms (the renderer reads three).
export function patchAdapter(code) {
  guard(code, "Adapter");
  return wrap(code, `
const items = __gvItems(__gvOut);
const today = __gvToday(); const t = __gvTheme(today);
let applied = 0;
for (const it of items) {
  const j = __gvJson(it); const p = j && j.renderPayload;
  if (!p || !Array.isArray(p.scenes)) continue;
  const morning = j.format === 'morning_prayer' || /morning/i.test(String(p.config?.coverSubtitle ?? ''));
  if (!morning) continue;
  p.scenes.forEach((s, i) => {
    if (!s || !Array.isArray(s.searchTerms)) return;
    const first = t.terms[i % t.terms.length];
    s.searchTerms = [first, ...s.searchTerms.filter(x => x !== first)].slice(0, 3);
    applied++;
  });
}
if (applied) { try { __gvDiag(__gvState(), today, { footageScenes: applied }); } catch (e) {} }
return __gvOut;
`);
}

// Recover the original node code from a v1-wrapped node, proven by re-wrapping it byte for byte.
export function unwrapV1(code, v1patch, isPrompt) {
  const head = "const __gvOut = await (async () => {\n";
  const a = code.indexOf(head), b = code.indexOf("\n})();\n\nconst __GV_THEMES=");
  if (!code.includes("grace-variety v1") || a < 0 || b < a) throw Error("Not a v1 node");
  let original = code.slice(a + head.length, b);
  if (isPrompt) original = original.replace(PROMPT_ANCHOR + " " + TOKEN, PROMPT_ANCHOR);
  if (v1patch(original) !== code) throw Error("v1 unwrap did not round-trip");
  return original;
}
