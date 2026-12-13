// Read only: dates of the three Google credentials and any credential errors since 05:00 UTC Dec 13. No secrets.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const c=(await api("credentials?limit=100")).data||[];
for(const x of c)if(/^GraceInAMinute/.test(x.name))console.log(JSON.stringify({cred:x.name,type:x.type,updated:x.updatedAt}));
const since=Date.parse("2026-12-13T05:00:00Z");const wfs=(await api("workflows?limit=250&active=true")).data||[];
for(const w of wfs){const r=await api("executions?workflowId="+w.id+"&limit=10&includeData=true");for(const e of r.data||[]){if(Date.parse(e.startedAt)<since)continue;const err=e.data?.resultData?.error;console.log(JSON.stringify({run:w.name,at:e.startedAt,status:e.status,err:String(err?.message||"").replace(/\S+@\S+/g,"<email>").slice(0,160)}));}}
