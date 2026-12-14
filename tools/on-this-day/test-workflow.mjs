// Runs a TEMP copy of the workflow once (private), then removes it.
// UPLOAD=false stops after the render and saves the MP4 to /tmp/otd-test.mp4.
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { api, sleep, HOST, loadSetup } from "./n8n-api.mjs";
import { buildWorkflow, RENDERER } from "./build-workflow.mjs";
const upload = process.env.UPLOAD === "true";
const quizOnly = process.env.QUIZ_ONLY === "true";
const date = { month: Number(process.env.TEST_MONTH || 12), day: Number(process.env.TEST_DAY || 16) };
const { creds, alertTo } = await loadSetup();
const webhookPath = "otd-test-" + randomUUID();
const wf = buildWorkflow({ creds, alertTo, mode: "private", upload: upload && !quizOnly, webhookPath, quizOnly });
let id;
try {
  id = (await api("/workflows", "POST", { name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings })).id;
  await api("/workflows/" + id + "/activate", "POST");
  let resp;
  for (let i = 0; i < 10; i++) { await sleep(2500); resp = await fetch(HOST + "/webhook/" + webhookPath, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(date), signal: AbortSignal.timeout(30000) }); if (resp.status !== 404) break; }
  if (!resp.ok) throw Error("Webhook HTTP " + resp.status);
  let result;
  for (let i = 0; i < 100 && !result; i++) {
    await sleep(10000);
    const ex = (await api("/executions?workflowId=" + id + "&limit=2")).data?.[0];
    if (!ex || !["success", "error", "crashed", "canceled"].includes(ex.status)) continue;
    const run = (await api("/executions/" + ex.id + "?includeData=true")).data?.resultData ?? {};
    const out = (n) => run.runData?.[n]?.at(-1)?.data?.main?.[0]?.[0]?.json;
    const fail = out("Report Failure");
    if (fail || ex.status !== "success") throw Error("Test failed: " + (fail?.body?.split("\n")[2] ?? run.error?.message ?? ex.status));
    result = upload ? out("Remember And Report") : out("Test Result");
  }
  if (!result) throw Error("Test timed out");
  if (!upload && !quizOnly) {
    const r = await fetch(RENDERER + "/api/short-video/" + result.renderId, { signal: AbortSignal.timeout(120000) });
    if (!r.ok) throw Error("MP4 download HTTP " + r.status);
    writeFileSync("/tmp/otd-test.mp4", Buffer.from(await r.arrayBuffer()));
    writeFileSync("/tmp/otd-test.json", JSON.stringify(result, null, 2));
  }
  console.log("TEST PASSED", JSON.stringify(upload ? { youtube: result.link, subject: result.subject } : { title: result.ytTitle, question: result.question, choices: result.choices, answer: result.answer, source: result.source, narration: result.narration, description: result.description }));
} finally {
  if (id) {
    try { await api("/workflows/" + id + "/deactivate", "POST"); } catch (e) { console.error("deactivate:", e.message); }
    for (let i = 0; i < 12; i++) { try { await api("/workflows/" + id, "DELETE"); console.log("TEMP test workflow removed"); break; } catch (e) { if (!e.message.includes("409")) throw e; await sleep(1500); } }
  }
}
