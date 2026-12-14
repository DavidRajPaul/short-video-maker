export const API = "https://meetdavidraj7.n8n-wsk.com/api/v1", HOST = "https://meetdavidraj7.n8n-wsk.com";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function api(path, method = "GET", data) {
  const key = process.env.N8N_API_KEY;
  if (!key) throw Error("Missing n8n API secret");
  const r = await fetch(API + path, { method, headers: { "X-N8N-API-KEY": key, Accept: "application/json", ...(data ? { "Content-Type": "application/json" } : {}) }, body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(30000) });
  const text = await r.text();
  if (!r.ok) throw Error(method + " " + path.split("?")[0] + " HTTP " + r.status + " " + text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, "[email]").slice(0, 200));
  return text ? JSON.parse(text) : {};
}
// Credentials by reference only (id + name), read from existing workflows.
export async function loadSetup() {
  const old = await api("/workflows/YByFJPezXGrLOPJ9");
  const grace = await api("/workflows/TCMiKoaj2xkNvK1L");
  const pick = (wf, type) => wf.nodes.map((n) => n.credentials?.[type]).find(Boolean);
  const gmailNode = grace.nodes.find((n) => n.type === "n8n-nodes-base.gmail" && /@/.test(String(n.parameters?.sendTo ?? "")) && !String(n.parameters.sendTo).startsWith("="));
  const creds = { gemini: pick(old, "googlePalmApi"), youtube: pick(old, "youTubeOAuth2Api"), gmail: gmailNode?.credentials?.gmailOAuth2 };
  for (const [k, v] of Object.entries(creds)) if (!v?.id) throw Error("Missing credential reference: " + k);
  return { creds, alertTo: String(gmailNode.parameters.sendTo) };
}
