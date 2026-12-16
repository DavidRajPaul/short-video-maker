// Read-only look at the shared publisher and quiz workflows, to design the
// daily miracle-carousel workflow. Changes nothing. Redacts tokens and keys.
const API="https://meetdavidraj7.n8n-wsk.com/api/v1",key=process.env.N8N_API_KEY;
if(!key)throw Error("N8N_API_KEY missing");
const get=async p=>{const r=await fetch(API+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p+" "+r.status);return r.json();};
const strip=s=>String(s??"")
 .replace(/\b(?:EAA|IGQ|ya29\.|private_)[A-Za-z0-9_.-]{10,}/g,"[REDACTED]")
 .replace(/((?:token|secret|password|private|key|apikey|api_key)\w*["']?\s*[:=]\s*["'`])[^"'`]{8,}/gi,"$1[REDACTED]")
 .replace(/(access_token=)[^&"'\s]+/gi,"$1[REDACTED]");
const ids={publisher:"UyXSFUjWdkjuqK1p",quiz:"nB10Ub0ZIxCe5gHI"};
for(const [label,id] of Object.entries(ids)){
 const wf=await get("/workflows/"+id);
 console.log(`=== ${label} ${id} name=${wf.name} active=${wf.active} activeVersionId=${wf.activeVersionId??wf.activeVersion?.versionId??""} versionId=${wf.versionId} nodes=${wf.nodes.length}`);
 console.log("settings "+JSON.stringify(wf.settings));
 for(const n of wf.nodes) console.log(`N ${JSON.stringify({name:n.name,type:n.type,v:n.typeVersion,disabled:!!n.disabled,cred:Object.fromEntries(Object.entries(n.credentials??{}).map(([k,v])=>[k,v.name]))})}`);
 console.log("CONNECTIONS "+JSON.stringify(Object.fromEntries(Object.entries(wf.connections).map(([k,v])=>[k,(v.main??[]).map(o=>(o??[]).map(x=>x.node))]))));
 for(const n of wf.nodes){
  const want=/settings|IG |FB |ImageKit|imagekit|Claim|claim|Ledger|ledger|Sheet|Normalize Publishing|Publish|Archive|Upload|mode|Route|Email|Gmail|Schedule|Trigger/i.test(n.name);
  if(!want)continue;
  const p=n.parameters??{};
  if(/SETTINGS/i.test(n.name)){
   const code=String(p.jsCode??p.jsonOutput??JSON.stringify(p.assignments??p));
   const keys=[...code.matchAll(/["']?([A-Za-z_][A-Za-z0-9_]*)["']?\s*:/g)].map(m=>m[1]);
   console.log(`P ${n.name} SETTINGS-KEYS ${JSON.stringify([...new Set(keys)])}`);
   continue;
  }
  console.log(`P ${n.name} ${strip(JSON.stringify(p)).slice(0,3500)}`);
 }
}
