// Check Gemini's quizzes and build the renderer request and YouTube post.
const d = $("Build Prompt").first().json;
const resp = $input.first().json;
const raw = resp.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
let quizzes = [];
try { quizzes = JSON.parse(raw.replace(/```json|```/gi, "").trim()).quizzes || []; } catch (e) { quizzes = []; }
const grim = /\b(kill\w*|dead|death|died|murder\w*|bomb\w*|war|blood\w*|massacre|suicide|nazi\w*|sex\w*|drug\w*|gun\w*)\b/i;
const norm = (s) => String(s ?? "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const bare = (s) => norm(s).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const reasons = [];
let pick;
for (const q of quizzes) {
  const c = d.candidates[q.index];
  const opts = [norm(q.correct), ...(Array.isArray(q.wrong) ? q.wrong.map(norm) : [])].map((o) => o.replace(/[.!?]+$/, ""));
  const fields = [q.hook, q.question, ...opts, q.fun_fact, q.title].map(norm);
  const problems = [];
  if (!c) problems.push("bad index");
  if (opts.length !== 3 || opts.some((o) => o.length < 1 || o.length > 30)) problems.push("options length");
  if (new Set(opts.map(bare)).size !== 3) problems.push("options not distinct");
  const question = norm(q.question);
  if (question.length < 15 || question.length > 140 || !question.endsWith("?")) problems.push("question shape");
  if (bare(opts[0]) && bare(question).includes(bare(opts[0]))) problems.push("answer in question");
  if (bare(opts[0]) && bare(q.title).includes(bare(opts[0]))) problems.push("answer in title");
  if (!norm(q.hook) || norm(q.hook).length > 90) problems.push("hook");
  if (norm(q.fun_fact).length < 20 || norm(q.fun_fact).length > 280) problems.push("fun fact");
  if (norm(q.title).length < 8 || norm(q.title).length > 70) problems.push("title");
  if (fields.some((f) => grim.test(f))) problems.push("tone");
  if (c && !bare(c.text + " " + c.extract).includes(bare(opts[0]).split(" ")[0])) problems.push("answer not in source");
  if (problems.length) { reasons.push(problems.join(", ")); continue; }
  pick = { q, c, opts, question };
  break;
}
if (!pick) return [{ json: { failed: true, reason: "No quiz passed the checks: " + (reasons.join(" | ") || "unreadable Gemini reply"), monthName: d.monthName, day: d.day, mode: d.mode } }];
const { q, c, opts, question } = pick;
// Rotate the right answer's position by date so it is not always A.
const pos = (d.month * 31 + d.day) % 3;
const choices = [opts[1], opts[2]];
choices.splice(pos, 0, opts[0]);
const letter = "ABC"[pos];
const ord = ["","first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth","twentieth","twenty-first","twenty-second","twenty-third","twenty-fourth","twenty-fifth","twenty-sixth","twenty-seventh","twenty-eighth","twenty-ninth","thirtieth","thirty-first"][d.day];
const yearSpoken = c.year >= 1000 ? String(c.year) : "in the year " + c.year;
const end = (s) => /[.!?]$/.test(s) ? s : s + ".";
const scene = (text, pauseAfterMs) => ({ text, searchTerms: ["history"], narration: { segments: [{ text, pauseAfterMs }] } });
const hook = end(norm(q.hook));
const spokenQ = `${d.monthName} ${ord}, ${yearSpoken}. ${question}`;
const scenes = [
  scene(hook, 400),
  scene(spokenQ, 550),
  scene(`A. ${choices[0]}.`, 300),
  scene(`B. ${choices[1]}.`, 300),
  scene(`C. ${choices[2]}.`, 450),
  { text: "Five seconds. Go! Tick, tock.", searchTerms: ["history"], narration: { segments: [{ text: "Five seconds. Go!", pauseAfterMs: 1600 }, { text: "Tick, tock.", pauseAfterMs: 1200 }] } },
  scene("Comment your answer! The answer is in the description. Follow for tomorrow's quiz!", 900),
];
const videoRequest = {
  scenes,
  config: {
    voice: "am_deep", speechSpeed: 1.0, orientation: "portrait", music: "funny/quirky", musicVolume: "low", paddingBack: 600,
    quizCard: { theme: "history", date: { month: d.monthName, day: d.day, year: String(c.year) }, question, choices },
  },
};
const ytTitle = (norm(q.title).replace(/[<>]/g, "") + " | " + d.monthName + " " + d.day + " History Quiz").slice(0, 100);
const description = [
  "Can you guess it? Comment A, B or C before you peek! 👇",
  "",
  `A) ${choices[0]}`, `B) ${choices[1]}`, `C) ${choices[2]}`,
  "", ".", ".", ".", ".", ".", "",
  `✅ Answer: ${letter}) ${choices[pos]}`,
  norm(q.fun_fact),
  "",
  `Source: Wikipedia, ${c.title || "On this day"} (${c.url})`,
  "",
  "New easy history quiz every day. Follow so you don't miss tomorrow's!",
  "",
  "#history #onthisday #quiz #shorts",
].join("\n").replace(/[<>]/g, "");
return [{ json: { failed: false, mode: d.mode, runId: d.runId, monthName: d.monthName, day: d.day, eventKey: c.key, year: c.year, source: c.url, answer: letter + ") " + choices[pos], videoRequest, ytTitle, description, tagsCsv: "history,on this day,history quiz,quiz,trivia,today in history,shorts" } }];
