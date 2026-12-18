// Releases growth-countdown-fix.mjs to the Christmas countdown child workflow, on David's Dec 18 ask.
// Prints only status lines, node names, counts, titles and public post links. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {patchCountdown,FAILED_IF,PREP,WAIT,SEO,MARK_RETRY,MARK_SEO} from "./growth-countdown-fix.mjs";
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const CHILD="lw6IvbrIW71nU1nO",DAILY="TCMiKoaj2xkNvK1L",FAILED_EXEC="2575";
const EXPECTED_ACTIVE="75dcea87-a7b6-4597-bc5a-88b2d57c0bc3";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-18-countdown-fix";
const RETRY=process.env.GRACE_RETRY==="approved-2026-12-18-repost-countdown";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(!["2026-12-18","2026-12-19"].includes(day))throw Error("Release window closed");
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
const AF=(async()=>{}).constructor;
const compile=g=>{for(const n of g.nodes)if(typeof n.parameters?.jsCode==="string"&&(n.parameters.jsCode.includes(MARK_RETRY)||n.parameters.jsCode.includes(MARK_SEO)))new AF("$input","$json","$","$runIndex",n.parameters.jsCode);};

// 1. Preflight in memory.
const child=await get(CHILD);
const live=activeGraph(child);
let alreadyLive=false;
if(child.activeVersionId!==EXPECTED_ACTIVE){alreadyLive=live.nodes.some(n=>n.name===SEO)&&live.nodes.some(n=>n.name===FAILED_IF);if(!alreadyLive)throw Error("Countdown active version drift");}
log({preflight:true,active:child.active,alreadyLive,executionTimeout:child.settings?.executionTimeout??null,apply:APPLY,retry:RETRY});
if(!alreadyLive){
  const {graph:cand,refs,abort,waitAmount,waitUnit}=patchCountdown(live);compile(cand);
  const changed=diffNames(cand,live);
  const added=cand.nodes.filter(n=>!live.nodes.some(x=>x.name===n.name)).map(n=>n.name);
  log({changedExisting:changed.filter(n=>!added.includes(n)),added,refsRedirected:refs,abort,waitAmount,waitUnit});
  const prepares=live.nodes.filter(n=>/^Prepare .* Public Christmas Input$/.test(n.name)).map(n=>n.name);
  log({prepareNodes:prepares,prepareReadsBuildByName:prepares.map(p=>!!refs[p])});
  const okChanged=changed.filter(n=>!added.includes(n)).every(n=>refs[n]);
  if(!okChanged||added.length!==4||prepares.length!==3||!prepares.every(p=>refs[p]))throw Error("Unexpected changes; stopping before release");
  if(!APPLY){log({dryRun:true});process.exit(0);}
  for(let i=0;i<20;i++){let busy=0;for(const s of ["running","waiting"]){try{busy+=((await api("executions?workflowId="+CHILD+"&status="+s+"&limit=5")).data||[]).length;}catch{}}if(!busy)break;if(i===19)throw Error("Countdown run in progress");await sleep(30000);}
  let staged=false,newVersion;
  try{
    const now=await get(CHILD);
    if(now.versionId!==child.versionId||now.activeVersionId!==child.activeVersionId)throw Error("Concurrent workflow edit");
    staged=true;
    await put(CHILD,{...child,...cand},child.settings||{});
    const s=await get(CHILD);if(!equal(graph(s),cand))throw Error("Stage verification failed");
    newVersion=s.versionId;await publish(CHILD,newVersion);
    const l=await get(CHILD);if(!l.active||l.activeVersionId!==newVersion||!equal(activeGraph(l),cand))throw Error("Publish readback failed");
    log({published:true,versionId:newVersion,previousActiveVersionId:child.activeVersionId});
  }catch(err){
    console.error("release failed; restoring: "+red(err.message));
    if(staged){try{const w=await get(CHILD);if(w.activeVersionId!==child.activeVersionId)await publish(CHILD,child.activeVersionId);await put(CHILD,child,child.settings||{});log({restored:true});}catch(e2){console.error("restore needs inspection: "+red(e2.message));}}
    process.exit(1);
  }
}
if(!RETRY){log({done:true,retried:false});process.exit(0);}

// 2. Re-run today's failed 1 PM run from the Christmas step (loads the current workflows).
const started=Date.now();
const ex=await api("executions/"+FAILED_EXEC+"/retry","POST",{loadWorkflow:true});
const newId=String(ex.id??"");log({retryStarted:true,newExecution:newId,status:ex.status??null});
let parent=ex;
for(let i=0;i<60&&newId;i++){try{parent=await api("executions/"+newId);}catch{}if(parent.finished||["success","error","crashed","canceled"].includes(parent.status))break;await sleep(20000);}
log({parentStatus:parent.status??null,finished:!!parent.finished});
const kids=(await api("executions?workflowId="+CHILD+"&limit=10")).data||[];
const mine=kids.filter(k=>Date.parse(k.startedAt)>=started-60000);
log({childRuns:mine.map(k=>({id:k.id,status:k.status,startedAt:k.startedAt,stoppedAt:k.stoppedAt}))});
const linkRe=/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com)\/[^\s"'<>]+/g;
for(const k of mine){
  const d=await api("executions/"+k.id+"?includeData=true");
  const rd=d.data?.resultData?.runData||{};
  log({child:k.id,nodesRun:Object.keys(rd).length,lastNode:d.data?.resultData?.lastNodeExecuted??null,error:red(d.data?.resultData?.error?.message)});
  const seo=rd[SEO]?.at(-1)?.data?.main?.[0]?.[0]?.json?.publisherInput;
  if(seo)log({seoTitle:seo.title,tagCount:(seo.tags||[]).length});
  log({renderTries:(rd["Create PRIVATE Quiz Video — Railway"]||[]).length});
  for(const [name,runs] of Object.entries(rd)){
    if(!/^(Record|Publish) /.test(name))continue;
    const items=runs.flatMap(r=>r.data?.main?.flat()||[]).map(i=>i?.json||{});
    const links=[...new Set(items.flatMap(j=>JSON.stringify(j).match(linkRe)||[]).map(u=>u.replace(/\\+$/,"")))];
    const st=items.map(j=>({ok:j.ok??j.success??null,status:typeof j.status==="string"?j.status:null,platform:j.platform??null,error:j.error?red(typeof j.error==="string"?j.error:j.error.message):null}));
    log({node:name,runError:red(runs.at(-1)?.error?.message),results:st,links});
  }
}
log({done:true});
