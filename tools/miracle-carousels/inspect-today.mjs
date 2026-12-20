// Read-only: list all n8n workflows (name, active, schedule) and today's executions (IST).
const api='https://meetdavidraj7.n8n-wsk.com/api/v1';
const h={'X-N8N-API-KEY':process.env.N8N_API_KEY};
const get=async p=>{const r=await fetch(api+p,{headers:h});if(!r.ok)throw Error(p+' HTTP '+r.status);return r.json();};
let wf=[],cur='';do{const j=await get('/workflows?limit=100'+(cur?'&cursor='+cur:''));wf.push(...j.data);cur=j.nextCursor;}while(cur);
const names={};
for(const w of wf){names[w.id]=w.name;const trig=w.nodes.filter(n=>/schedule|cron/i.test(n.type)).map(n=>JSON.stringify(n.parameters?.rule??n.parameters)).join(' ');
 const hay=JSON.stringify(w.nodes).toLowerCase();const pencil=/pencil|sketch|crayon/.test(hay);
 console.log('WF',w.id,w.active?'ON ':'off',w.name,'|',trig.slice(0,160),pencil?'| MENTIONS pencil/sketch/crayon':'');}
const since=Date.parse('2026-12-19T18:30:00Z');
let ex=[];cur='';for(let k=0;k<5;k++){const j=await get('/executions?limit=100'+(cur?'&cursor='+cur:''));ex.push(...j.data);cur=j.nextCursor;if(!cur||Date.parse(j.data.at(-1)?.startedAt)<since)break;}
for(const e of ex.filter(e=>Date.parse(e.startedAt)>=since))console.log('EX',e.id,e.startedAt,e.status,e.mode,names[e.workflowId]??e.workflowId);
