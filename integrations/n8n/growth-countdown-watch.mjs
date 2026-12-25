// Read-only: watches the re-run of the Dec 18 countdown and prints its status and public post links. (read-only unless the retry flag is set)
// Read-only: watches the re-run of the Dec 18 countdown and prints its status and public post links.
import {createHash} from "node:crypto";
import {patchCountdown,FAILED_IF,PREP,WAIT,SEO,MARK_RETRY,MARK_SEO} from "./growth-countdown-fix.mjs";
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const CHILD="lw6IvbrIW71nU1nO",DAILY="TCMiKoaj2xkNvK1L",FAILED_EXEC="2575";
const EXPECTED_ACTIVE="75dcea87-a7b6-4597-bc5a-88b2d57c0bc3";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");


const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());

const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const equal=(a,b)=>hash(a)===hash(b);
const graph=w=>({nodes:w.nodes,connections:w.connections});
const diffNames=(a,b)=>{const m=new Map(b.nodes.map(n=>[n.name,hash(n)]));return a.nodes.filter(n=>m.get(n.name)!==hash(n)).map(n=>n.name);};
const red=s=>String(s??"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{32,}/g,"<long>").slice(0,200);
async function api(path,method="GET",payload){
  const r=await fetch(base+path,{method,headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(60000)});
  if(!r.ok){let m="";try{m=red((await r.json()).message);}catch{}throw Error(method+" "+path.split("?")[0].replace(/[A-Za-z0-9]{12,}/g,"<id>")+" HTTP "+r.status+" "+m);}return r.status===204?{}:r.json();
}
const get=id=>api("workflows/"+id);
const put=(id,w,settings)=>api("workflows/"+id+"?publishIfActive=false","PUT",{name:w.name,nodes:w.nodes,connections:w.connections,settings});
const publish=(id,versionId)=>api("workflows/"+id+"/publish","POST",{versionId});
const activeGraph=w=>{if(!w.activeVersion?.nodes||w.activeVersion.versionId!==w.activeVersionId)throw Error("Published graph cannot be proven");return graph(w.activeVersion);};
const log=o=>console.log(JSON.stringify(o));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const started=Date.parse(process.env.GRACE_SINCE||"2026-12-18T07:50:00Z");
{const wl=(await api("workflows?limit=100")).data||[];const nm=Object.fromEntries(wl.map(w=>[w.id,w.name]));log({activeWorkflows:wl.filter(w=>w.active).map(w=>w.name)});
const all=((await api("executions?limit=60")).data||[]).filter(k=>Date.parse(k.startedAt)>=Date.parse(process.env.GRACE_DAY||"2026-12-21T00:00:00Z"));
log({todayRuns:all.map(k=>({wf:nm[k.workflowId]||k.workflowId,id:k.id,status:k.status,mode:k.mode,startedAt:k.startedAt,stoppedAt:k.stoppedAt}))});
for(const k of all.filter(k=>k.status==="error")){try{const d=await api("executions/"+k.id+"?includeData=true");log({errorRun:k.id,wf:nm[k.workflowId],lastNode:d.data?.resultData?.lastNodeExecuted??null,error:red(d.data?.resultData?.error?.message)});}catch{}}}
for(const id of String(process.env.GRACE_IDS||"").split(",").filter(Boolean)){try{const e=await api("executions/"+id+"?includeData=true");const rd=e.data?.resultData?.runData||{};const wd=e.waitTill||e.data?.waitTill||null;log({exec:id,status:e.status,finished:e.finished,stoppedAt:e.stoppedAt,waitTill:wd,lastNode:e.data?.resultData?.lastNodeExecuted??null,error:red(e.data?.resultData?.error?.message),nodes:Object.keys(rd).length});
for(const p of ["youtube","facebook","instagram"]){const j=rd["Record "+p+" Delivery Result"]?.at(-1)?.data?.main?.[0]?.[0]?.json;if(j)log({exec:id,platform:p,status:j.status??null,error:j.error?red(j.error.message||j.error):null,links:[...new Set(JSON.stringify(j).match(/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com)\/[^\s"'<>\\]+/g)||[])]});}}catch(err){log({exec:id,err:red(err.message)});}}
const RETRY=process.env.GRACE_RETRY==="approved-2026-12-18-repost-countdown-2";
let retryErr=null;
if(RETRY){fetch(base+"executions/"+FAILED_EXEC+"/retry",{method:"POST",headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},body:JSON.stringify({loadWorkflow:true}),signal:AbortSignal.timeout(1500000)}).then(async r=>{let j={};try{j=await r.json();}catch{}log({retryHttp:r.status,retryExec:j.id??null,retryStatus:j.status??null,msg:red(j.message)});}).catch(e=>{retryErr=red(e.message);log({retryFetchError:retryErr});});log({retryRequested:true});await sleep(20000);}{const a=((await api("executions?workflowId="+DAILY+"&limit=4")).data||[]),b=((await api("executions?workflowId="+CHILD+"&limit=4")).data||[]);log({latestDaily:a.map(k=>({id:k.id,status:k.status,mode:k.mode,retryOf:k.retryOf??null,retrySuccessId:k.retrySuccessId??null,startedAt:k.startedAt,createdAt:k.createdAt??null,stoppedAt:k.stoppedAt})),latestChild:b.map(k=>({id:k.id,status:k.status,startedAt:k.startedAt,stoppedAt:k.stoppedAt}))});}
for(let i=0;i<50;i++){
  const d=((await api("executions?workflowId="+DAILY+"&limit=5")).data||[]).filter(k=>Date.parse(k.startedAt)>=started);
  const c=((await api("executions?workflowId="+CHILD+"&limit=10")).data||[]).filter(k=>Date.parse(k.startedAt)>=started);
  const busy=[...d,...c].some(k=>["running","waiting","new"].includes(k.status)||!k.stoppedAt);
  log({daily:d.map(k=>({id:k.id,status:k.status,mode:k.mode,retryOf:k.retryOf??null,startedAt:k.startedAt,stoppedAt:k.stoppedAt})),child:c.map(k=>({id:k.id,status:k.status,startedAt:k.startedAt,stoppedAt:k.stoppedAt}))});
  const seen=c.length>0;if(seen&&!busy)break;if(!RETRY&&!busy)break;await sleep(30000);
}
const mine=((await api("executions?workflowId="+CHILD+"&limit=10")).data||[]).filter(k=>Date.parse(k.startedAt)>=started);
const linkRe=/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com)\/[^\s"'<>\\]+/g;
for(const k of mine){
  const d=await api("executions/"+k.id+"?includeData=true");
  const rd=d.data?.resultData?.runData||{};
  log({child:k.id,status:k.status,nodesRun:Object.keys(rd).length,lastNode:d.data?.resultData?.lastNodeExecuted??null,error:red(d.data?.resultData?.error?.message)});
  const seo=rd[SEO]?.at(-1)?.data?.main?.[0]?.[0]?.json?.publisherInput;
  if(seo)log({seoTitle:seo.title,tagCount:(seo.tags||[]).length,descLines:String(seo.description||"").split("\n").length});
  log({renderTries:(rd["Create PRIVATE Quiz Video — Railway"]||[]).length,renderFailedChecks:(rd["Prepare Render Retry"]||[]).length});
  for(const [name,runs] of Object.entries(rd)){
    if(!/^(Record|Publish) /.test(name))continue;
    const items=runs.flatMap(r=>r.data?.main?.flat()||[]).map(i=>i?.json||{});
    const links=[...new Set(items.flatMap(j=>JSON.stringify(j).match(linkRe)||[]))];
    const st=items.map(j=>({ok:j.ok??j.success??null,status:typeof j.status==="string"?j.status:null,platform:j.platform??null,error:j.error?red(typeof j.error==="string"?j.error:j.error.message):null}));
    log({node:name,runError:red(runs.at(-1)?.error?.message),results:st,links});
  }
}
log({done:true});
