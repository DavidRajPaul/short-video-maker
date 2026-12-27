// Read-only: Dec 27 morning run 2789 (what posted before Instagram failed) and runs 2794-2795.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const red=s=>String(s??"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{40,}/g,"<long>").slice(0,300);
const linkRe=/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com)\/[^\s"'<>\\]+/g;
const wl=(await api("workflows?limit=100")).data;const nm=Object.fromEntries(wl.map(w=>[w.id,w.name]));
const d=await api("executions/2789?includeData=true");const rd=d.data.resultData.runData;
const order=Object.entries(rd).map(([k,v])=>[k,v[0]?.startTime||0]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
console.log(JSON.stringify({nodesRun:order.length,lastTen:order.slice(-14)}));
for(const n of order.filter(n=>/YouTube|YT|Facebook|FB|IG|Instagram|Upload|Publish/i.test(n))){const it=rd[n].at(-1);const j=it?.data?.main?.[0]?.[0]?.json||{};
 const keys=Object.keys(j).slice(0,12);const err=it?.error?.message||j.error?.message||j.error;
 console.log(JSON.stringify({node:n,keys,status:typeof j.status==="string"?j.status:(typeof j.status_code==="string"?j.status_code:null),id:typeof j.id==="string"?(j.id.length<40?j.id:"<long>"):null,error:err?red(typeof err==="string"?err:JSON.stringify(err)):null,links:[...new Set(JSON.stringify(j).match(linkRe)||[])].slice(0,3)}));}
const title=JSON.stringify(rd).match(/"short_title":"([^"]{3,80})"/);console.log(JSON.stringify({title:title?title[1]:null}));
for(const id of ["2794","2795"]){const e=await api("executions/"+id+"?includeData=true");const r2=e.data?.resultData?.runData||{};const s=JSON.stringify(r2);
 console.log(JSON.stringify({exec:id,wf:nm[e.workflowId]||e.workflowId,status:e.status,nodes:Object.keys(r2),links:[...new Set(s.match(linkRe)||[])].slice(0,5),titles:[...new Set([...s.matchAll(/"(?:title|short_title)":"([^"]{3,90})"/g)].map(m=>m[1]))].slice(0,4)}));}
