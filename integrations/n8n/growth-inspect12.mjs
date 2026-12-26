// Read-only: what the Miracle Story workflow posted Dec 24-26 (titles and public links only).
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const wl=(await api("workflows?limit=100")).data;const ms=wl.find(w=>/Miracle Story/.test(w.name));
const w=await api("workflows/"+ms.id);const g=w.activeVersion||w;
console.log(JSON.stringify({triggers:g.nodes.filter(n=>/trigger/i.test(n.type)).map(n=>({name:n.name,type:n.type,rule:n.parameters?.rule})),uploadNodes:g.nodes.filter(n=>/youtube|upload|executeWorkflow/i.test(n.type+" "+n.name)).map(n=>n.name+" ("+n.type+")")}));
const ex=((await api("executions?workflowId="+ms.id+"&limit=20")).data||[]).filter(e=>e.startedAt>="2026-12-22");
const linkRe=/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|instagram\.com)\/[^\s"'<>\\]+/g;
for(const e of ex){const d=await api("executions/"+e.id+"?includeData=true");const rd=d.data?.resultData?.runData||{};const s=JSON.stringify(rd);
const titles=[...new Set([...s.matchAll(/"title":"([^"]{5,90})"/g)].map(m=>m[1]))].slice(0,6);
console.log(JSON.stringify({exec:e.id,startedAt:e.startedAt,status:e.status,titles,links:[...new Set(s.match(linkRe)||[])].slice(0,6),mentionsChile:/chile|miner|700 metres|33 men/i.test(s),hasThisVideo:s.includes("R7WyeoxZVYA"),chileTitles:[...new Set([...s.matchAll(/"title":"([^"]*(?:33 men|Chile|mine)[^"]*)"/gi)].map(m=>m[1]))].slice(0,3)}));}
