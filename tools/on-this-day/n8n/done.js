// Remember the event (no repeats) and prepare the result email.
const quiz = $("Validate Quiz").first().json;
const up = $input.first().json;
const ytId = String(up.uploadId || up.id || "");
if (!ytId) throw new Error("YouTube returned no video id");
const store = $getWorkflowStaticData("global");
store.usedEvents = [...(store.usedEvents || []), quiz.eventKey].slice(-1500);
store.lastPublished = { date: new Date().toISOString(), youtubeId: ytId, mode: quiz.mode };
const link = "https://youtube.com/shorts/" + ytId;
return [{ json: { subject: (quiz.mode === "public" ? "PUBLISHED" : "PRIVATE TEST") + " - On This Day quiz - " + quiz.ytTitle, body: `On This Day history quiz (${quiz.monthName} ${quiz.day})\n\n${link}\nAnswer: ${quiz.answer}\nSource: ${quiz.source}\nPrivacy: ${quiz.mode}`, youtubeId: ytId, link } }];
