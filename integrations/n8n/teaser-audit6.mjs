// Read only (rerun Dec 20 evening): Google credential dates, today's runs of active workflows with errors. No secrets.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const c=(await api("credentials?limit=100")).data||[];
for(const x of c)if(/^GraceInAMinute/.test(x.name))console.log(JSON.stringify({cred:x.name,updated:x.updatedAt}));
const since=Date.parse("2026-12-19T18:30:00Z");const wfs=(await api("workflows?limit=250&active=true")).data||[];
for(const w of wfs){console.log(JSON.stringify({active:w.name,id:w.id}));const r=await api("executions?workflowId="+w.id+"&limit=15&includeData=true");for(const e of r.data||[]){if(Date.parse(e.startedAt)<since)continue;const rd=e.data?.resultData||{};const err=rd.error;console.log(JSON.stringify({run:w.name,id:e.id,at:e.startedAt,stop:e.stoppedAt,status:e.status,last:rd.lastNodeExecuted,email:Object.keys(rd.runData||{}).filter(k=>/EMAIL|Email|Alert/.test(k)).map(k=>k+":"+(rd.runData[k][0]?.executionStatus||"?")),errNode:err?.node?.name,err:String(err?.message||"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{24,}/g,"<long>").slice(0,200)}));}}
