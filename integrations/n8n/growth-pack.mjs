// Approved (David, 12 Dec 2026, "Make all three live"), parts 2 and 3:
// clearer descriptions and hashtags (prompt rules + follow footer) and the "Morning Prayer · Day N" series label.
// Each Code node keeps its original code unchanged inside a wrapper that only post-processes the output.
export const MARK="grace-growth packaging v1";
export const EPOCH="2026-12-12"; // Day 1 = 13 Dec 2026 (IST)
export const FOOTER="🙏 New prayer every morning and a Bible verse every evening. Follow Grace in a Minute so you don't miss tomorrow's.";
export const RULES_TAG="WRITING RULES FOR THE EXISTING JSON FIELDS";
const COMMON=[
  "- description: write to the viewer as you, in 2 or 3 short sentences. The first sentence names the moment this is for. End with one simple question viewers can answer in a few words, for example: Who are you praying for today? Never start with This video, A Catholic, A morning or A brief, and never describe the video itself.",
  "- hashtags: 3 to 5 tags, broad ones first (prayer, jesus, catholic), then 1 or 2 that match today's theme. No spaces inside a tag.",
  "- No clickbait, no ALL CAPS, no emoji, and no promises of healing or money."
];
export const MORNING_RULES="\n\n"+RULES_TAG+" (keep every field name and the exact JSON format):\n"+COMMON.join("\n")+"\n- Keep the title rules above.";
export const EVENING_RULES="\n\n"+RULES_TAG+" (keep every field name and the exact JSON format):\n- headline or title field: one plain-English line of 3 to 7 words about what the verse promises the viewer, for example: God Is Near When Your Heart Breaks. Do not put the verse reference in it.\n"+COMMON.join("\n");

const wrap=(code,post)=>{
  if(code.includes(MARK))throw Error("already packaged");
  return `/* ${MARK} (2026-12-12): original node code runs unchanged below; output post-processed. */\n`+
    `const __ggOut = await (async () => {\n${code}\n})();\n`+
    `try {\nconst __ggItems = Array.isArray(__ggOut) ? __ggOut : [__ggOut];\nconst __ggJ = it => (it && typeof it === 'object' && it.json && typeof it.json === 'object') ? it.json : it;\n${post}\n} catch (e) {}\nreturn __ggOut;\n`;
};

export const patchPrompt=(code,rules)=>wrap(code,`
const __ggRules = ${JSON.stringify(rules)};
for (const it of __ggItems) { const j = __ggJ(it); if (j && typeof j.gemini_prompt === 'string' && !j.gemini_prompt.includes(${JSON.stringify(RULES_TAG)})) j.gemini_prompt += __ggRules; }`);

export const patchParse=code=>wrap(code,`
let __ggFmt; try { __ggFmt = $('Init Config').first().json.format; } catch (e) {}
const __ggIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const __ggDay = Math.round((Date.parse(__ggIst) - Date.parse(${JSON.stringify(EPOCH)})) / 864e5);
for (const it of __ggItems) {
  const j = __ggJ(it); if (!j || typeof j !== 'object' || j.fatal) continue;
  const morning = (j.format ?? __ggFmt) === 'morning_prayer';
  if (typeof j.description === 'string' && j.description.trim()) {
    let d = j.description.trim();
    if (morning && __ggDay >= 1 && !d.includes('Morning Prayer · Day')) d = 'Morning Prayer · Day ' + __ggDay + '\\n' + d;
    if (!d.includes('Follow Grace in a Minute')) d = d + '\\n\\n' + ${JSON.stringify(FOOTER)};
    j.description = d;
  }
  if (Array.isArray(j.hashtags)) j.hashtags = j.hashtags.filter(Boolean).slice(0, 5);
}`);

export const TITLE_SUFFIX="{{ (() => { try { if ($('Init Config').first().json.format !== 'morning_prayer') return ''; const d = Math.round(($now.setZone('Asia/Kolkata').startOf('day').toMillis() - DateTime.fromISO('"+EPOCH+"T00:00:00', { zone: 'Asia/Kolkata' }).toMillis()) / 86400000); return d >= 1 ? ' · Morning Prayer Day ' + d : ''; } catch (e) { return ''; } })() }}";

export function patchDaily(g){
  const w=structuredClone(g);
  const code=name=>{const n=w.nodes.find(x=>x.name===name);if(!n||typeof n.parameters?.jsCode!=="string")throw Error("Missing node "+name);return n;};
  const p=code("Build Gemini Prompt");p.parameters.jsCode=patchPrompt(p.parameters.jsCode,MORNING_RULES);
  const s=code("Parse Script");s.parameters.jsCode=patchParse(s.parameters.jsCode);
  const y=w.nodes.find(x=>x.name==="Prepare YouTube Data");
  const a=y?.parameters?.assignments?.assignments?.find(x=>x.name==="title");
  if(!a||typeof a.value!=="string"||!a.value.startsWith("="))throw Error("YouTube title assignment not as expected");
  if(a.value.includes("Morning Prayer Day"))throw Error("Title suffix already present");
  a.value=a.value+TITLE_SUFFIX;
  return w;
}
export function patchEvening(g){
  const w=structuredClone(g);
  const p=w.nodes.find(x=>x.name==="Build Gemini Prompt");
  if(!p||typeof p.parameters?.jsCode!=="string")throw Error("Missing evening prompt");
  p.parameters.jsCode=patchPrompt(p.parameters.jsCode,EVENING_RULES);
  return w;
}
export const DAILY_CHANGED=["Build Gemini Prompt","Parse Script","Prepare YouTube Data"];
export const EVENING_CHANGED=["Build Gemini Prompt"];
