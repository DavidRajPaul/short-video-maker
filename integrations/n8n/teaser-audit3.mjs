// Read only: list n8n credentials (name, type, dates) and which workflows use them, plus recent
// credential errors. Prints no secret values.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;if(!key)throw Error("no key");
async function api(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(p.split("?")[0]+" HTTP "+r.status);return r.json();}
const log=o=>console.log(JSON.stringify(o));
try{let cur="",all=[];do{const r=await api("credentials?limit=100"+(cur?"&cursor="+cur:""));all.push(...(r.data||[]));cur=r.nextCursor||"";}while(cur);
  for(const c of all)log({cred:c.name,type:c.type,id:c.id,created:c.createdAt,updated:c.updatedAt});}catch(e){log({credentialsListError:String(e.message)});}
const use={};const wfs=(await api("workflows?limit=250")).data||[];
for(const w of wfs)for(const n of w.nodes||[])for(const [t,c] of Object.entries(n.credentials||{})){const k=(c.name||"")+" | "+t;(use[k]??=new Set()).add(w.name+(w.active?"":" (inactive)"));}
for(const [k,v] of Object.entries(use))log({usedBy:k,workflows:[...v]});
const since=Date.parse("2026-12-06T00:00:00Z");
for(const w of wfs.filter(w=>w.active)){const r=await api("executions?workflowId="+w.id+"&status=error&limit=50&includeData=true");
  for(const e of r.data||[]){if(Date.parse(e.startedAt)<since)continue;const err=e.data?.resultData?.error;const node=err?.node?.name||e.data?.resultData?.lastNodeExecuted;const msg=String(err?.message||err?.description||"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{24,}/g,"<long>").slice(0,200);
    if(/credential|oauth|token|reconnect|auth|invalid_grant|401|403/i.test(msg))log({credError:w.name,at:e.startedAt,node,msg});}}
// Latest successful use per active workflow
for(const w of wfs.filter(w=>w.active)){const r=await api("executions?workflowId="+w.id+"&status=success&limit=1");log({lastSuccess:w.name,at:r.data?.[0]?.startedAt||null});}
