// Builds the n8n "On This Day | History Quiz" workflow from the scripts in ./n8n.
// Credentials and the alert address are filled in at deploy time from n8n itself,
// so nothing private is stored in this public repository.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const here = new URL("./n8n/", import.meta.url);
const code = (f) => readFileSync(new URL(f, here), "utf8");
export const NAME = "On This Day | History Quiz (5:30 PM IST)";
// On This Day has its own video maker, separate from Grace in a Minute's.
export const RENDERER = process.env.OTD_RENDERER_URL || "https://otd-video-maker-UNSET.invalid";

/**
 * mode: "public" (daily schedule) or "private" (webhook test; private YouTube upload).
 * upload: false stops after the render (for a test while the YouTube login is expired).
 */
export function buildWorkflow({ creds, alertTo, mode = "public", upload = true, webhookPath, quizOnly = false }) {
  const nodes = [], connections = {};
  let x = 0;
  const add = (name, type, typeVersion, parameters, extra = {}) => { nodes.push({ name, id: randomUUID(), type, typeVersion, position: [x += 240, extra.y ?? 0], parameters, ...extra, y: undefined }); return name; };
  const link = (from, to, output = 0) => {
    connections[from] ??= { main: [] };
    while (connections[from].main.length <= output) connections[from].main.push([]);
    connections[from].main[output].push({ node: to, type: "main", index: 0 });
  };
  const codeNode = (name, js, extra = {}) => add(name, "n8n-nodes-base.code", 2, { mode: "runOnceForAllItems", jsCode: js }, extra);
  const failsTo = { onError: "continueErrorOutput" };

  const trigger = mode === "public"
    ? add("Daily 5:30 PM IST", "n8n-nodes-base.scheduleTrigger", 1.2, { rule: { interval: [{ triggerAtHour: 17, triggerAtMinute: 30 }] } })
    : add("Test Trigger", "n8n-nodes-base.webhook", 2.1, { httpMethod: "POST", path: webhookPath, responseMode: "onReceived", options: {} }, { webhookId: randomUUID() });
  codeNode("Init", code("init.js").replace("__MODE__", mode));
  add("Fetch Wikipedia Events", "n8n-nodes-base.httpRequest", 4.2, {
    url: "=https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/{{ $json.mm }}/{{ $json.dd }}",
    sendHeaders: true, headerParameters: { parameters: [{ name: "User-Agent", value: "OnThisDayQuiz/1.0 (daily YouTube history quiz; n8n)" }, { name: "Accept", value: "application/json" }] },
    options: { timeout: 30000 },
  }, { retryOnFail: true, maxTries: 3, waitBetweenTries: 5000, ...failsTo });
  codeNode("Pick Events", code("candidates.js"), failsTo);
  codeNode("Build Prompt", code("prompt.js"));
  add("Gemini Write Quiz", "n8n-nodes-base.httpRequest", 4.2, {
    method: "POST", url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    authentication: "predefinedCredentialType", nodeCredentialType: "googlePalmApi",
    sendBody: true, specifyBody: "json", jsonBody: "={{ $json.geminiBody }}", options: { timeout: 90000 },
  }, { credentials: { googlePalmApi: creds.gemini }, retryOnFail: true, maxTries: 3, waitBetweenTries: 10000, ...failsTo });
  codeNode("Validate Quiz", code("validate.js"));
  add("Quiz OK?", "n8n-nodes-base.if", 2, { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "loose" }, conditions: [{ id: randomUUID(), leftValue: "={{ $json.failed }}", rightValue: false, operator: { type: "boolean", operation: "false", singleValue: true } }], combinator: "and" }, options: {} });
  add("Render Video", "n8n-nodes-base.httpRequest", 4.2, {
    method: "POST", url: RENDERER + "/api/short-video", sendBody: true, specifyBody: "json", jsonBody: "={{ $json.videoRequest }}", options: { timeout: 60000 },
  }, { retryOnFail: true, maxTries: 2, waitBetweenTries: 15000, ...failsTo });
  codeNode("Store Video ID", code("store-id.js"));
  add("Wait For Render", "n8n-nodes-base.wait", 1.1, { amount: 1, unit: "minutes" }, { webhookId: randomUUID() });
  add("Check Render", "n8n-nodes-base.httpRequest", 4.2, {
    url: "=" + RENDERER + "/api/short-video/{{ $('Store Video ID').first().json.videoId }}/status", options: { response: { response: { responseFormat: "text" } }, timeout: 30000 },
  }, { retryOnFail: true, maxTries: 3, waitBetweenTries: 5000 });
  codeNode("Render Status", code("status.js"));
  add("Ready?", "n8n-nodes-base.switch", 3.2, { rules: { values: [
    { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "strict" }, conditions: [{ id: randomUUID(), leftValue: "={{ $json.status }}", rightValue: "ready", operator: { type: "string", operation: "equals" } }], combinator: "and" }, renameOutput: true, outputKey: "ready" },
    { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "strict" }, conditions: [{ id: randomUUID(), leftValue: "={{ $json.status }}", rightValue: "failed", operator: { type: "string", operation: "equals" } }], combinator: "and" }, renameOutput: true, outputKey: "failed" },
  ] }, options: { fallbackOutput: "extra", renameFallbackOutput: "waiting" } });
  add("Download MP4", "n8n-nodes-base.httpRequest", 4.2, {
    url: "=" + RENDERER + "/api/short-video/{{ $('Store Video ID').first().json.videoId }}", options: { response: { response: { responseFormat: "file" } }, timeout: 120000 },
  }, { retryOnFail: true, maxTries: 3, waitBetweenTries: 10000, ...failsTo });
  codeNode("Report Failure", code("failed.js"), { y: 300 });
  // A render-only test sends no emails; its result is read from the execution.
  if (upload) add("Email Failure", "n8n-nodes-base.gmail", 2.1, { sendTo: alertTo, subject: "={{ $json.subject }}", emailType: "text", message: "={{ $json.body }}", options: { appendAttribution: false } }, { onError: "continueRegularOutput", credentials: { gmailOAuth2: creds.gmail }, y: 300 });

  link(trigger, "Init"); link("Init", "Fetch Wikipedia Events");
  link("Fetch Wikipedia Events", "Pick Events"); link("Fetch Wikipedia Events", "Report Failure", 1);
  link("Pick Events", "Build Prompt"); link("Pick Events", "Report Failure", 1);
  link("Build Prompt", "Gemini Write Quiz");
  link("Gemini Write Quiz", "Validate Quiz"); link("Gemini Write Quiz", "Report Failure", 1);
  link("Validate Quiz", "Quiz OK?"); link("Quiz OK?", "Render Video", 0); link("Quiz OK?", "Report Failure", 1);
  link("Render Video", "Store Video ID"); link("Render Video", "Report Failure", 1);
  link("Store Video ID", "Wait For Render"); link("Wait For Render", "Check Render"); link("Check Render", "Render Status");
  link("Render Status", "Ready?"); link("Ready?", "Download MP4", 0); link("Ready?", "Report Failure", 1); link("Ready?", "Wait For Render", 2);
  link("Download MP4", "Report Failure", 1);
  if (upload) link("Report Failure", "Email Failure");

  if (upload) {
    add("Upload To YouTube", "n8n-nodes-base.youTube", 1, {
      resource: "video", operation: "upload", title: "={{ $('Validate Quiz').first().json.ytTitle }}", regionCode: "IN", categoryId: "27",
      options: { description: "={{ $('Validate Quiz').first().json.description }}", privacyStatus: mode === "public" ? "public" : "private", tags: "={{ $('Validate Quiz').first().json.tagsCsv }}", selfDeclaredMadeForKids: false },
    }, { credentials: { youTubeOAuth2Api: creds.youtube }, ...failsTo });
    codeNode("Remember And Report", code("done.js"));
    add("Email Result", "n8n-nodes-base.gmail", 2.1, { sendTo: alertTo, subject: "={{ $json.subject }}", emailType: "text", message: "={{ $json.body }}", options: { appendAttribution: false } }, { onError: "continueRegularOutput", credentials: { gmailOAuth2: creds.gmail } });
    link("Download MP4", "Upload To YouTube"); link("Upload To YouTube", "Remember And Report"); link("Upload To YouTube", "Report Failure", 1);
    link("Remember And Report", "Email Result");
  } else {
    codeNode("Test Result", "const q=$('Validate Quiz').first().json;return [{json:{testPassed:true,renderId:" + (quizOnly ? "null" : "$('Store Video ID').first().json.videoId") + ",ytTitle:q.ytTitle,description:q.description,answer:q.answer,source:q.source,question:q.videoRequest.config.quizCard.question,choices:q.videoRequest.config.quizCard.choices,narration:q.videoRequest.scenes.map(s=>s.text)}}];");
    link("Download MP4", "Test Result");
  }
  if (quizOnly) {
    // Writes the quiz only: no render, no upload, no email.
    connections["Quiz OK?"].main[0] = [{ node: "Test Result", type: "main", index: 0 }];
    const keep = new Set(["Test Trigger", "Init", "Fetch Wikipedia Events", "Pick Events", "Build Prompt", "Gemini Write Quiz", "Validate Quiz", "Quiz OK?", "Test Result", "Report Failure"]);
    for (let i = nodes.length - 1; i >= 0; i--) if (!keep.has(nodes[i].name)) nodes.splice(i, 1);
    for (const k of Object.keys(connections)) { if (!keep.has(k)) { delete connections[k]; continue; } for (const outs of connections[k].main) for (let j = outs.length - 1; j >= 0; j--) if (!keep.has(outs[j].node)) outs.splice(j, 1); }
  }
  for (const n of nodes) delete n.y;
  return { name: mode === "public" ? NAME : "TEMP On This Day quiz test " + Date.now(), nodes, connections, settings: { timezone: "Asia/Kolkata", executionOrder: "v1", saveManualExecutions: true } };
}
