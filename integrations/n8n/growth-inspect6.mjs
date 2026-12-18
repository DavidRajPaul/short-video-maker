// Read-only. Why the Dec 18 1 PM countdown failed (daily exec 2575 and countdown child runs). Prints node names, statuses, error text and counts only.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const get=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error("HTTP "+r.status+" "+p.split("?")[0]);return r.json();};
const clip=(s,n=300)=>String(s??"").replace(/https?:\/\/\S+/g,"<url>").replace(/(key|token|secret|password|authorization)\S*/gi,"<redacted>").slice(0,n);
function shape(j){if(!j||typeof j!=="object")return typeof j;const o={keys:Object.keys(j).slice(0,30)};
  for(const k of ["title","description","status","error","message","reason","videoUrl","url","id","jobId","day","daysLeft"]) if(j[k]!==undefined){const v=j[k];o[k]=typeof v==="string"?("str:"+v.length+(["status","error","message","reason"].includes(k)?" "+clip(v,160):"")):typeof v==="object"?"obj":String(v).slice(0,40);}
  return o;}
async function showExec(id,label){
  const x=await get(`executions/${id}?includeData=true`);
  const rd=x.data?.resultData||{};
  console.log("### "+label+" exec "+id+" wf "+x.workflowId+" "+x.status+" start "+x.startedAt+" stop "+x.stoppedAt+" lastNode "+(rd.lastNodeExecuted||""));
  if(rd.error)console.log("ERR "+JSON.stringify({name:rd.error.name,msg:clip(rd.error.message),desc:clip(rd.error.description),node:rd.error.node?.name,line:rd.error.lineNumber,cause:clip(rd.error.cause?.message)}));
  for(const [name,runs] of Object.entries(rd.runData||{})){
    const last=runs[runs.length-1];const items=last?.data?.main?.flatMap(x=>x||[])||[];
    const e=runs.map(r=>r.error).filter(Boolean).map(e=>({msg:clip(e.message),desc:clip(e.description),line:e.lineNumber,http:e.httpCode,cause:clip(e.cause?.message,160)}));
    console.log(JSON.stringify({node:name,runs:runs.length,status:runs.map(r=>r.executionStatus),ms:runs.map(r=>r.executionTime),err:e,items:items.length,first:shape(items[0]?.json)}));
  }
  return x;
}
const d=await showExec(2575,"daily");
// node types around the failing node (names and types only)
const w=await get("workflows/TCMiKoaj2xkNvK1L");const nodes=(w.activeVersion||w).nodes;
for(const n of nodes){if(/christmas|countdown|quote/i.test(n.name))console.log("NODE "+JSON.stringify({name:n.name,type:n.type,tv:n.typeVersion,retry:n.retryOnFail,tries:n.maxTries,wait:n.waitBetweenTries,onError:n.onError,wfRef:typeof n.parameters?.workflowId==="object"?n.parameters.workflowId.value:n.parameters?.workflowId,mode:n.parameters?.mode,waitForSub:n.parameters?.options?.waitForSubWorkflow}));}
// countdown child recent runs
for(const wf of ["lw6IvbrIW71nU1nO"]){
  const list=await get(`executions?workflowId=${wf}&limit=6`);
  for(const e of list.data)console.log("CHILD "+JSON.stringify({id:e.id,status:e.status,start:e.startedAt,stop:e.stoppedAt}));
  for(const e of list.data.filter(e=>e.startedAt>="2026-12-18").slice(0,3))await showExec(e.id,"child");
  const okOne=list.data.find(e=>e.status==="success");if(okOne)await showExec(okOne.id,"child-ok");
}
// daily runs of last 3 days for 1 PM slot status
const dl=await get("executions?workflowId=TCMiKoaj2xkNvK1L&limit=12");
for(const e of dl.data)console.log("DAILY "+JSON.stringify({id:e.id,status:e.status,start:e.startedAt}));
