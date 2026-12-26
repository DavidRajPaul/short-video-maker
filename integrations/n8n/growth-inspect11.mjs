// Read-only: what the shared publisher posted on Dec 25-26 (titles and content types are public post text).
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const wl=(await api("workflows?limit=100")).data;const nm=Object.fromEntries(wl.map(w=>[w.id,w.name]));
const pub=wl.find(w=>/Shared Publisher/.test(w.name));
let ex=[];let cur="";for(let i=0;i<4;i++){const r=await api("executions?workflowId="+pub.id+"&limit=100"+(cur?"&cursor="+cur:""));ex=ex.concat(r.data||[]);cur=r.nextCursor;if(!cur)break;if(ex.some(e=>e.startedAt<"2026-12-24T18:00"))break;}
ex=ex.filter(e=>e.startedAt>="2026-12-24T18:30"&&e.startedAt<"2026-12-26T18:30");
const seen=new Set();
for(const e of ex.reverse()){try{const d=await api("executions/"+e.id+"?includeData=true");const rd=d.data?.resultData?.runData||{};const j=rd["Normalize Publishing Input"]?.[0]?.data?.main?.[0]?.[0]?.json||{};const t=j.title||j.publisherInput?.title;const k=(t||"")+"|"+(j.mode||"");if(!t||seen.has(k))continue;seen.add(k);console.log(JSON.stringify({startedAt:e.startedAt,mode:j.mode||null,contentType:j.contentType||null,contentId:j.contentId||null,title:String(t).slice(0,90),parent:d.data?.parentExecution?nm[d.data.parentExecution.workflowId]||d.data.parentExecution.workflowId:null}));}catch(err){}}
// Other workflows that can upload on their own (names only)
console.log(JSON.stringify({active:wl.filter(w=>w.active).map(w=>w.name)}));
