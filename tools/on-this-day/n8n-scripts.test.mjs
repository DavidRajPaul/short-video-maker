import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const run = (file, env) => new Function("$input", "$", "$json", "$getWorkflowStaticData", readFileSync(new URL("./n8n/" + file, import.meta.url), "utf8").replace("__MODE__", env.mode ?? "private"))(
  { first: () => ({ json: env.input }) }, (n) => ({ first: () => ({ json: env.nodes[n] }), item: { json: env.nodes[n] } }), env.input, () => env.store ?? {});
const init = { mode: "private", month: 12, day: 16, monthName: "December", mm: "12", dd: "16", runId: "t" };
const feed = { selected: [
  { year: 1773, text: "American Revolution: Members of the Sons of Liberty disguised as Mohawks dump 342 chests of tea into Boston Harbor as a protest against the Tea Act.", pages: [{ normalizedtitle: "Boston Tea Party", extract: "The Boston Tea Party was a political protest.", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Boston_Tea_Party" } } }] },
  { year: 1944, text: "World War II: The Battle of the Bulge begins.", pages: [{ title: "Battle_of_the_Bulge", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Battle_of_the_Bulge" } } }] },
  { year: 1903, text: "The Taj Mahal Palace Hotel in Mumbai opens its doors to guests.", pages: [{ title: "Taj_Mahal_Palace_Hotel", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Taj_Mahal_Palace_Hotel" } } }] },
  { year: 1707, text: "The last recorded eruption of Mount Fuji in Japan begins.", pages: [{ title: "Mount_Fuji", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Mount_Fuji" } } }] },
] };
test("picks friendly events and skips war", () => {
  const [{ json }] = run("candidates.js", { input: feed, nodes: { Init: init } });
  assert.equal(json.candidates.length, 3);
  assert.ok(!json.candidates.some((c) => /Bulge/.test(c.text)));
});
test("validate builds renderer request with rotated answer", () => {
  const [{ json: built }] = run("candidates.js", { input: feed, nodes: { Init: init } });
  const gemini = { candidates: [{ content: { parts: [{ text: JSON.stringify({ quizzes: [
    { index: 0, hook: "Things got soggy in Boston!", question: "Angry colonists dumped something into Boston Harbor. What was it?", correct: "Tea", wrong: ["Pizza", "Their homework"], fun_fact: "Protesters dumped 342 chests of tea into Boston Harbor to protest the Tea Act.", title: "What Did Boston Throw in the Harbor?" },
  ] }) }] } }] };
  const [{ json }] = run("validate.js", { input: gemini, nodes: { "Build Prompt": { ...built } } });
  assert.equal(json.failed, false, json.reason);
  const choices = json.videoRequest.config.quizCard.choices;
  assert.equal(choices[(12 * 31 + 16) % 3], "Tea");
  assert.equal(json.videoRequest.scenes.length, 7);
  assert.match(json.videoRequest.scenes[1].text, /^December sixteenth, 1773\./);
  assert.match(json.description, /Answer: [ABC]\) Tea/);
  assert.ok(json.ytTitle.length <= 100);
});
test("validate rejects answer in question and unreadable replies", () => {
  const [{ json: built }] = run("candidates.js", { input: feed, nodes: { Init: init } });
  const bad = { candidates: [{ content: { parts: [{ text: JSON.stringify({ quizzes: [{ index: 0, hook: "Hi!", question: "Which tea was dumped in Boston?", correct: "Tea", wrong: ["A", "B"], fun_fact: "Protesters dumped tea into the harbor.", title: "Boston Harbor Quiz" }] }) }] } }] };
  assert.equal(run("validate.js", { input: bad, nodes: { "Build Prompt": built } })[0].json.failed, true);
  assert.equal(run("validate.js", { input: { candidates: [] }, nodes: { "Build Prompt": built } })[0].json.failed, true);
});
