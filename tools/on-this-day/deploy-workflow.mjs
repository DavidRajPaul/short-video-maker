// Creates or updates the daily workflow in n8n. It is never switched on here.
import { api, loadSetup } from "./n8n-api.mjs";
import { buildWorkflow, NAME } from "./build-workflow.mjs";
const { creds, alertTo } = await loadSetup();
const wf = buildWorkflow({ creds, alertTo, mode: "public" });
const list = await api("/workflows?limit=200");
const existing = (list.data ?? []).find((w) => w.name === NAME);
if (existing?.active) throw Error("The daily workflow is switched on; refusing to change it from here");
const body = { name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings };
const saved = existing ? await api("/workflows/" + existing.id, "PUT", body) : await api("/workflows", "POST", body);
console.log(JSON.stringify({ workflow: NAME, id: saved.id, created: !existing, active: saved.active, nodes: saved.nodes?.length }));
