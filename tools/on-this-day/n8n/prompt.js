const d = $input.first().json;
const list = d.candidates.map((c, i) => `#${i} | year ${c.year} | ${c.text}\n   Background: ${c.extract}`).join("\n");
const prompt = `You write a daily "On This Day in History" quiz for a YouTube Short. Audience: families, teens and adults worldwide. Tone: funny, playful and warm. Difficulty: EASY (most 12-year-olds could guess it).

Date: ${d.monthName} ${d.day}. Events that happened on this date (from Wikipedia):
${list}

Write THREE quiz options, each about a DIFFERENT event from the list, best first. Prefer events that are famous, positive or curious (inventions, firsts, discoveries, sports, space, culture). Avoid tragedies, violence, wars, politics, religion and anything sad.

For each quiz:
- "index": the event number from the list.
- "hook": one short funny spoken line (max 12 words) that teases the event without revealing the answer. It must not start with "On this day".
- "question": one clear easy question (max 120 characters) ending with "?". Do not put the year or the date in it. It must not contain or hint at the answer word.
- "correct": the correct answer, 1 to 4 words, taken from the event text.
- "wrong": two clearly wrong, silly but family-friendly answers (1 to 4 words each) of the same type, so the right answer is easy but the wrong ones make people smile.
- "fun_fact": one or two sentences (max 240 characters) using ONLY facts stated in the event text or Background above. No new numbers or names.
- "title": a curious YouTube title (max 60 characters) that does not reveal the answer.

Return only JSON: {"quizzes":[{"index":0,"hook":"","question":"","correct":"","wrong":["",""],"fun_fact":"","title":""}]}`;
return [{ json: { ...d, geminiBody: { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.9, responseMimeType: "application/json" } } } }];
