// Pauses the miracle carousel workflow (Dec 16 night): David asked for a preview before each post,
// so no post goes out in the old design. Rollback: activate-daily-workflow.mjs.
const API = "https://meetdavidraj7.n8n-wsk.com/api/v1", key = process.env.N8N_API_KEY;
if (!key) throw Error("N8N_API_KEY missing");
const ID = "U42EdDDy0KfSh6Te";
async function call(method, p) {
  const r = await fetch(API + p, { method, headers: { "X-N8N-API-KEY": key, "content-type": "application/json" } });
  const t = await r.text();
  if (!r.ok) throw Error(`${method} ${p} -> ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : {};
}
const wf = await call("GET", `/workflows/${ID}`);
console.log("name", wf.name, "active(before)", wf.active);
if (wf.active) await call("POST", `/workflows/${ID}/deactivate`);
const back = await call("GET", `/workflows/${ID}`);
console.log(`READBACK id=${back.id} active=${back.active}`);
if (back.active) throw Error("still active");
const ex = await call("GET", `/executions?workflowId=${ID}&limit=5`);
for (const e of ex.data || []) console.log("EXEC", e.id, e.status, e.startedAt, e.stoppedAt);
