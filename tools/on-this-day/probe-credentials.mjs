// Temporary probe: checks that the old On This Day logins still work and which
// YouTube channel the YouTube login posts to. Creates a TEMP workflow, runs it
// once through a random webhook, then deactivates and deletes it.
// Prints only the channel title and ok/failed per login. No uploads, no writes.
import { randomUUID } from "node:crypto";
const API = "https://meetdavidraj7.n8n-wsk.com/api/v1", HOST = "https://meetdavidraj7.n8n-wsk.com";
const key = process.env.N8N_API_KEY;
if (!key) throw Error("Missing n8n API secret");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(path, method = "GET", data) {
  const r = await fetch(API + path, { method, headers: { "X-N8N-API-KEY": key, Accept: "application/json", ...(data ? { "Content-Type": "application/json" } : {}) }, body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(30000) });
  const text = await r.text();
  if (!r.ok) throw Error(method + " " + path + " HTTP " + r.status);
  return text ? JSON.parse(text) : {};
}
const old = await api("/workflows/YByFJPezXGrLOPJ9");
const credOf = (type) => old.nodes.map((n) => n.credentials?.[type]).find(Boolean);
const grace = await api("/workflows/TCMiKoaj2xkNvK1L");
const graceYt = grace.nodes.map((n) => n.credentials?.youTubeOAuth2Api).find(Boolean);
const probes = [
  ["otd_youtube", "youTubeOAuth2Api", credOf("youTubeOAuth2Api"), "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true"],
  ["grace_youtube", "youTubeOAuth2Api", graceYt, "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true"],
  ["otd_sheets", "googleSheetsOAuth2Api", credOf("googleSheetsOAuth2Api"), "https://sheets.googleapis.com/v4/spreadsheets/1xQizR9qQDFXgRv7yVmVVcAOYUIH9lZfBbTxCvktt5Ys?fields=sheets.properties.title"],
  ["otd_gmail", "gmailOAuth2", credOf("gmailOAuth2"), "https://gmail.googleapis.com/gmail/v1/users/me/labels?fields=labels.id"],
];
const path = "otd-probe-" + randomUUID();
const nodes = [{ name: "Probe Trigger", id: randomUUID(), type: "n8n-nodes-base.webhook", typeVersion: 2.1, webhookId: randomUUID(), position: [0, 0], parameters: { httpMethod: "POST", path, responseMode: "onReceived", options: {} } }];
const connections = {};
let prev = "Probe Trigger";
probes.forEach(([label, type, cred, url], i) => {
  if (!cred) { console.log(label, "no credential on workflow"); return; }
  const name = "Probe " + label;
  nodes.push({ name, id: randomUUID(), type: "n8n-nodes-base.httpRequest", typeVersion: 4.2, position: [220 * (i + 1), 0], onError: "continueRegularOutput", alwaysOutputData: true, credentials: { [type]: cred }, parameters: { url, authentication: "predefinedCredentialType", nodeCredentialType: type, options: {} } });
  connections[prev] = { main: [[{ node: name, type: "main", index: 0 }]] };
  prev = name;
});
const gem = credOf("googlePalmApi");
if (gem) {
  const name = "Probe otd_gemini";
  nodes.push({ name, id: randomUUID(), type: "n8n-nodes-base.httpRequest", typeVersion: 4.2, position: [1200, 0], onError: "continueRegularOutput", alwaysOutputData: true, credentials: { googlePalmApi: gem }, parameters: { url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash", authentication: "predefinedCredentialType", nodeCredentialType: "googlePalmApi", options: {} } });
  connections[prev] = { main: [[{ node: name, type: "main", index: 0 }]] };
}
let id;
try {
  const created = await api("/workflows", "POST", { name: "TEMP On This Day login probe " + Date.now(), nodes, connections, settings: { timezone: "Asia/Kolkata", executionOrder: "v1" } });
  id = created.id;
  await api("/workflows/" + id + "/activate", "POST");
  let resp;
  for (let i = 0; i < 10; i++) { await sleep(2500); resp = await fetch(HOST + "/webhook/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(30000) }); if (resp.status !== 404) break; }
  if (!resp.ok) throw Error("Webhook HTTP " + resp.status);
  for (let i = 0; i < 30; i++) {
    await sleep(2500);
    const ex = (await api("/executions?workflowId=" + id + "&limit=2")).data?.[0];
    if (!ex || !["success", "error", "crashed", "canceled"].includes(ex.status)) continue;
    const run = (await api("/executions/" + ex.id + "?includeData=true")).data?.resultData?.runData ?? {};
    for (const n of nodes.slice(1)) {
      const r = run[n.name]?.at(-1);
      const j = r?.data?.main?.[0]?.[0]?.json ?? {};
      const err = r?.error ?? j.error;
      const label = n.name.replace("Probe ", "");
      if (err) { const m = String(err.message ?? err.description ?? JSON.stringify(err)); console.log(label, "FAILED", /invalid_grant|expired|revoked/i.test(m) ? "login expired or revoked" : /40[13]/.test(m) ? "not authorized" : m.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "[email]").slice(0, 120)); continue; }
      if (label.endsWith("youtube")) { const c = j.items?.[0]; console.log(label, "OK", JSON.stringify({ channel: c?.snippet?.title ?? null, subscribers: c?.statistics?.subscriberCount ?? null, videos: c?.statistics?.videoCount ?? null })); }
      else if (label === "otd_sheets") console.log(label, "OK", JSON.stringify((j.sheets ?? []).map((s) => s.properties?.title)));
      else console.log(label, "OK");
    }
    break;
  }
} finally {
  if (id) {
    try { await api("/workflows/" + id + "/deactivate", "POST"); } catch (e) { console.error("deactivate:", e.message); }
    for (let i = 0; i < 12; i++) { try { await api("/workflows/" + id, "DELETE"); console.log("TEMP probe removed"); break; } catch (e) { if (!e.message.includes("409")) throw e; await sleep(1500); } }
  }
}
