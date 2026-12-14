// Pick family-friendly Wikipedia "On this day" events not used before.
const init = $("Init").first().json;
const feed = $input.first().json;
const store = $getWorkflowStaticData("global");
const used = new Set(store.usedEvents || []);
const grim = /\b(massacres?|genocide|terror\w*|bomb\w*|shoot\w*|shot|murder\w*|kill\w*|execut\w*|assassinat\w*|suicide|rape\w*|abus\w*|slave\w*|lynch\w*|hostages?|hijack\w*|crash\w*|disasters?|earthquakes?|tsunamis?|famine|epidemic|pandemic|riots?|holocaust|nazis?|deaths?|died|dies|deadly|fatal\w*|casualt\w*|victims?|explo\w*|attack\w*|invasions?|invade\w*|nuclear|burn\w*|sank|sinks|sinking|wreck\w*|war|wars|battle\w*|coup|genocid\w*|plague)\b/i;
const pool = [...(feed.selected || []), ...(feed.events || [])];
const seen = new Set();
const candidates = [];
for (const e of pool) {
  const text = String(e.text || "").replace(/\s+/g, " ").trim();
  if (!text || typeof e.year !== "number" || e.year < 1 || grim.test(text)) continue;
  const page = (e.pages || [])[0] || {};
  const title = String(page.normalizedtitle || page.titles?.normalized || page.title || "").replace(/_/g, " ");
  const url = String(page.content_urls?.desktop?.page || "");
  if (!/^https:\/\/en\.wikipedia\.org\/wiki\//.test(url)) continue;
  const key = init.mm + "-" + init.dd + "-" + e.year + "-" + title.toLowerCase();
  if (seen.has(key) || used.has(key)) continue;
  seen.add(key);
  candidates.push({ key, year: e.year, text, title, url, extract: String(page.extract || "").replace(/\s+/g, " ").slice(0, 700) });
  if (candidates.length >= 20) break;
}
if (candidates.length < 3) throw new Error("Only " + candidates.length + " suitable events for " + init.monthName + " " + init.day);
return [{ json: { ...init, candidates } }];
