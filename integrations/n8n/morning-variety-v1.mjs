// Morning prayer variety: rotating themes, recent-title memory and theme-matched footage terms.
// Applied to the live daily workflow by wrapping three existing Code nodes. The original node code
// runs unchanged inside the wrapper; the wrapper only post-processes its output and never throws.

export const TOKEN = "[[GRACE_VARIETY]]";
export const PROMPT_ANCHOR = "Use a distinctive 3–7 word emotional headline.";

// Order matters: the first run (13 Dec 2026) takes index 0, then one theme per day.
// Thirty themes means no theme repeats for thirty mornings.
export const THEMES = [
  { title: "Making Room at the Table", alt: "A Seat for the Lonely", angle: "noticing someone who will be alone this season and inviting them in", terms: ["family dinner table", "friends sharing meal", "candle dinner"] },
  { title: "Behind Before Monday Begins", alt: "Grace for an Unready Week", angle: "the week has not started and you already feel behind, and God meets you there", terms: ["calendar planner desk", "morning coffee window", "person writing notebook"] },
  { title: "When Prayer Feels Dry", alt: "Praying Without Feelings", angle: "praying even when the words feel empty and God feels quiet", terms: ["woman praying quietly", "empty church pews", "hands folded prayer"] },
  { title: "Scrolling Into Comparison", alt: "Worth Beyond the Screen", angle: "the phone makes you feel behind everyone, but your worth is in Christ", terms: ["person scrolling phone", "woman looking out window", "putting phone down"] },
  { title: "Waiting Isn't Wasted", alt: "Advent Patience", angle: "waiting in Advent as making room for Christ", terms: ["advent candles", "lit candle dark", "window snow evening"] },
  { title: "The Word I Said Too Fast", alt: "Making a Sharp Word Right", angle: "a sharp word from yesterday and the grace to apologise", terms: ["two friends talking", "handshake reconciliation", "coffee conversation"] },
  { title: "Rest Without Guilt", alt: "A Slower Saturday", angle: "taking a slower day as a gift from God, not a failure", terms: ["reading book armchair", "slow morning tea", "relaxing by window"] },
  { title: "Joy That Isn't Pretending", alt: "Honest Joy in Hard Seasons", angle: "real joy in a hard season, without pretending everything is fine", terms: ["smiling woman sunlight", "children playing snow", "christmas lights bokeh"] },
  { title: "A Bill You Can't Pay Yet", alt: "Trust Over the Budget", angle: "an unexpected expense and trusting God with provision, with no promise of wealth", terms: ["person reading letter", "calculator kitchen table", "thoughtful man window"] },
  { title: "Caring for an Aging Parent", alt: "Strength for the Caregiver", angle: "the tiredness and love of caring for an elderly parent", terms: ["elderly hands holding", "senior woman smiling", "caregiver helping elderly"] },
  { title: "The Hospital Waiting Room", alt: "Near a Sick Loved One", angle: "sitting with a sick loved one and asking for peace, not promising healing", terms: ["hospital corridor", "holding hands bedside", "window light quiet"] },
  { title: "A Mistake at Work", alt: "After I Got It Wrong", angle: "owning a mistake at work with honesty and without shame", terms: ["office desk laptop", "colleagues meeting", "man thinking office"] },
  { title: "Parenting on Little Sleep", alt: "Patience for Tired Parents", angle: "a parent losing patience after a short night", terms: ["parent child morning", "baby sleeping crib", "mother hugging child"] },
  { title: "A Quiet Act of Kindness", alt: "Kindness No One Sees", angle: "doing one hidden good thing today without needing credit", terms: ["helping neighbor groceries", "holding door open", "volunteer giving food"] },
  { title: "Choosing Between Two Roads", alt: "Wisdom for a Decision", angle: "a decision with no clear answer and asking God for wisdom", terms: ["forest path fork", "person walking road", "map planning table"] },
  { title: "The Long Commute Alone", alt: "Company on the Road", angle: "a lonely commute turned into a quiet conversation with God", terms: ["train window travel", "bus city morning", "driving road sunrise"] },
  { title: "When the Answer Is Delayed", alt: "Still Waiting on God", angle: "a prayer that has not been answered yet", terms: ["clock ticking wall", "woman waiting bench", "sunrise slow clouds"] },
  { title: "Friendship Gone Quiet", alt: "Reaching Out First", angle: "a friendship that drifted and the courage to send the first message", terms: ["old friends photo", "writing letter desk", "two women walking"] },
  { title: "Studying for the Exam", alt: "Peace Before a Test", angle: "a student facing an exam and asking for a clear mind", terms: ["student studying books", "library study desk", "writing exam paper"] },
  { title: "A Child Far From Home", alt: "Praying for an Absent Child", angle: "a parent praying for a son or daughter living far away", terms: ["airport goodbye hug", "video call family", "mother looking photo"] },
  { title: "Grief at Christmas", alt: "An Empty Chair This Season", angle: "missing someone who has died during a festive season", terms: ["candle memorial", "empty chair window", "christmas ornament close"] },
  { title: "Learning to Say No", alt: "Boundaries With Love", angle: "saying no kindly so you can say yes to what matters", terms: ["calm woman breathing", "closing laptop", "walking park alone"] },
  { title: "Gratitude for Small Things", alt: "Thanks for Ordinary Gifts", angle: "thanking God for one small ordinary gift noticed today", terms: ["coffee steam morning", "flowers on table", "bread on kitchen counter"] },
  { title: "A Job Search That Drags On", alt: "Hope Between Jobs", angle: "searching for work and holding onto dignity and hope", terms: ["job interview handshake", "man typing laptop", "city morning street"] },
  { title: "Marriage Under Strain", alt: "Gentleness at Home", angle: "a tense season at home and asking for gentle words", terms: ["couple holding hands", "couple walking together", "home kitchen morning"] },
  { title: "Forgiving Yourself", alt: "Mercy for My Own Failure", angle: "accepting God's mercy for a failure you keep replaying", terms: ["sunrise over field", "person walking beach", "open bible light"] },
  { title: "Serving When Tired", alt: "Love on an Empty Tank", angle: "serving others well when your own strength feels low", terms: ["volunteers serving meal", "nurse walking hallway", "hands helping"] },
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

// Runtime helpers injected into the n8n Code nodes. Plain JS, no imports.
export const RUNTIME = String.raw`
const __GV_THEMES=${"__THEMES__"};
const __GV_SEEDS=${"__SEEDS__"};
const __gvNorm=s=>String(s??'').toLowerCase().replace(/^prayer:\s*/,'').replace(/[^a-z0-9 ]/g,' ').replace(/\b(a|an|the|for|of|in|to|my|your|morning|prayer|daily)\b/g,' ').replace(/\s+/g,' ').trim();
const __gvToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const __gvState=()=>{let sd;try{sd=$getWorkflowStaticData('global');}catch(e){sd={};}if(!sd.graceVariety||typeof sd.graceVariety!=='object')sd.graceVariety={cursor:0,recent:[]};const g=sd.graceVariety;if(!Array.isArray(g.recent))g.recent=[];if(!Number.isInteger(g.cursor))g.cursor=0;return g;};
const __gvTheme=g=>{const today=__gvToday();if(g.pending&&g.pending.date===today&&__GV_THEMES[g.pending.idx])return __GV_THEMES[g.pending.idx];const used=new Set(g.recent.slice(-25).map(r=>r.theme));let idx=g.cursor%__GV_THEMES.length;for(let i=0;i<__GV_THEMES.length&&used.has(__GV_THEMES[idx].title);i++)idx=(idx+1)%__GV_THEMES.length;g.pending={date:today,idx};g.cursor=idx+1;return __GV_THEMES[idx];};
const __gvRecentTitles=g=>[...__GV_SEEDS,...g.recent.map(r=>r.title)].filter(Boolean);
const __gvPlain=v=>v!==null&&typeof v==='object'&&(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype);
const __gvMap=(v,f)=>{if(typeof v==='string')return f(v);if(!__gvPlain(v))return v;if(Array.isArray(v))return v.map(x=>__gvMap(x,f));const o={};for(const k of Object.keys(v))o[k]=__gvMap(v[k],f);return o;};
const __gvItems=out=>Array.isArray(out)?out:[out];
const __gvJson=it=>it&&typeof it==='object'&&it.json&&typeof it.json==='object'?it.json:it;
`;

export function runtimeSource() {
  return RUNTIME.replace("__THEMES__", JSON.stringify(THEMES)).replace("__SEEDS__", JSON.stringify(SEED_TITLES));
}

const wrap = (original, post) =>
  `/* grace-variety v1 (2026-12-12): original node code runs unchanged below; output post-processed for morning variety. */\n` +
  `const __gvOut = await (async () => {\n${original}\n})();\n` +
  `${runtimeSource()}\n` +
  `try {\n${post}\n} catch (e) { return __gvOut; }\n`;

// 1. Build Gemini Prompt: the anchor sentence gains a token; the wrapper swaps it for today's theme and the banned titles.
export function patchPrompt(code) {
  if (code.includes("grace-variety v1")) throw Error("Prompt node already patched");
  if (code.split(PROMPT_ANCHOR).length !== 2) throw Error("Prompt anchor not found exactly once");
  const marked = code.replace(PROMPT_ANCHOR, PROMPT_ANCHOR + " " + TOKEN);
  return wrap(marked, `
if (!JSON.stringify(__gvOut ?? null).includes(${JSON.stringify(TOKEN)})) return __gvOut;
const g = __gvState(); const t = __gvTheme(g);
const banned = [...new Set(__gvRecentTitles(g))].slice(-60).join('; ');
const text = "Today's assigned theme: " + t.title + ". Moment: " + t.angle + ". Build the whole prayer around this one everyday moment. Use the headline '" + t.title + "' or a fresh 3-7 word headline about this exact moment. Never reuse or closely echo any of these recent titles: " + banned + ". Do not open with Waking up, Honestly, Ugh, Sometimes, It is easy to feel, or a question about feeling overwhelmed. Avoid the recently overused themes of peace in uncertainty, courage for the next step, patience before a busy day, gratitude for work, kindness to difficult people and hope after a hard night unless they are today's assigned theme.";
return __gvMap(__gvOut, s => s.split(${JSON.stringify(TOKEN)}).join(text));
`);
}

// 2. Map Script to Expressive Adapter: replace a repeated morning title with the theme title and remember it.
export function patchMap(code) {
  if (code.includes("grace-variety v1")) throw Error("Map node already patched");
  return wrap(code, `
const items = __gvItems(__gvOut);
const j0 = __gvJson(items[0]);
if (!j0 || j0.format !== 'morning_prayer') return __gvOut;
const g = __gvState(); const t = __gvTheme(g);
const recent = new Set(__gvRecentTitles(g).map(__gvNorm));
const oldTitle = String(j0.short_title ?? '').trim();
let title = oldTitle.replace(/^PRAYER:\\s*/i, '').trim();
if (!title || recent.has(__gvNorm(title))) title = recent.has(__gvNorm(t.title)) ? t.alt : t.title;
const today = __gvToday();
g.recent = g.recent.filter(r => r.date !== today).concat([{ date: today, title, theme: t.title }]).slice(-90);
if (!oldTitle || title === oldTitle.replace(/^PRAYER:\\s*/i, '').trim()) return __gvOut;
return __gvMap(__gvOut, s => s === oldTitle ? (oldTitle.match(/^PRAYER:\\s*/i) ? 'PRAYER: ' + title : title) : s);
`);
}

// 3. Expressive Narration Adapter: put theme-matched footage terms first in every morning scene.
export function patchAdapter(code) {
  if (code.includes("grace-variety v1")) throw Error("Adapter node already patched");
  return wrap(code, `
const items = __gvItems(__gvOut);
const g = __gvState();
const today = __gvToday();
if (!g.pending || g.pending.date !== today) return __gvOut;
const t = __GV_THEMES[g.pending.idx]; if (!t) return __gvOut;
for (const it of items) {
  const j = __gvJson(it); const p = j && j.renderPayload;
  if (!p || !Array.isArray(p.scenes)) continue;
  const morning = j.format === 'morning_prayer' || /morning/i.test(String(p.config?.coverSubtitle ?? ''));
  if (!morning) continue;
  p.scenes.forEach((s, i) => {
    if (!s || !Array.isArray(s.searchTerms)) return;
    const first = t.terms[i % t.terms.length];
    s.searchTerms = [first, ...s.searchTerms.filter(x => x !== first)].slice(0, 4);
  });
}
return __gvOut;
`);
}
