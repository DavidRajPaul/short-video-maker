// Switches on the miracle carousel workflow, after David's yes on Dec 16, 2026.
// Checks it is the expected workflow at 6:45 PM IST and that the manifest is reachable first.
// Rollback: POST /workflows/U42EdDDy0KfSh6Te/deactivate.
const API = "https://meetdavidraj7.n8n-wsk.com/api/v1", key = process.env.N8N_API_KEY;
if (!key) throw Error("N8N_API_KEY missing");
const ID = "U42EdDDy0KfSh6Te", NAME = "Grace In A Minute | Miracle Story Carousels (daily)";
async function call(method, p) {
  const r = await fetch(API + p, { method, headers: { "X-N8N-API-KEY": key, "content-type": "application/json" } });
  const t = await r.text();
  if (!r.ok) throw Error(`${method} ${p} -> ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : {};
}
const wf = await call("GET", `/workflows/${ID}`);
if (wf.name !== NAME) throw Error("unexpected workflow name: " + wf.name);
const trig = wf.nodes.find(n => n.type === "n8n-nodes-base.scheduleTrigger");
const cron = trig?.parameters?.rule?.interval?.[0]?.expression;
console.log("trigger", trig?.name, "cron", cron, "tz", wf.settings?.timezone, "active(before)", wf.active);
if (cron !== "45 18 * * *" || wf.settings?.timezone !== "Asia/Kolkata") throw Error("schedule not 6:45 PM IST, refusing");
const m = await (await fetch("https://raw.githubusercontent.com/DavidRajPaul/short-video-maker/miracle-carousel-media/miracle/manifest.json?t=" + Date.now())).json();
console.log("manifest stories", m.stories.length, "mediaCommit", m.mediaCommit);
if (m.stories.length !== 30) throw Error("manifest not 30 stories");
if (!wf.active) await call("POST", `/workflows/${ID}/activate`);
const back = await call("GET", `/workflows/${ID}`);
console.log(`READBACK id=${back.id} active=${back.active} versionId=${back.versionId} nodes=${back.nodes.length}`);
if (!back.active) throw Error("still inactive after activate");
// Dec 16 night: re-activated with the approval gate (posts only after David's yes for that media commit)
