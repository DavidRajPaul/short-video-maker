// Morning titles name the viewer's moment. Applied on David's "Make it live" (Dec 20).
// Prints only status lines and node names. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {patchDaily as patchRaw,MARK} from "./growth-morning-title.mjs";
let CHANGED={};const patchDaily=g=>{const r=patchRaw(g);CHANGED=r.changed;return r.graph;};
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const DAILY="TCMiKoaj2xkNvK1L";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-20-morning-titles";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(!["2026-12-20","2026-12-21"].includes(day))throw Error("Release window closed");
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const equal=(a,b)=>hash(a)===hash(b);
const graph=w=>({nodes:w.nodes,connections:w.connections});
const diffNames=(a,b)=>{const m=new Map(b.nodes.map(n=>[n.name,hash(n)]));return a.nodes.filter(n=>m.get(n.name)!==hash(n)).map(n=>n.name).concat(b.nodes.filter(n=>!a.nodes.some(x=>x.name===n.name)).map(n=>n.name));};
async function api(path,method="GET",payload){
  const r=await fetch(base+path,{method,headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(30000)});
  if(!r.ok){let m="";try{m=String((await r.json()).message||"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{24,}/g,"<long>").slice(0,240);}catch{}throw Error(method+" "+path.split("?")[0].replace(/[A-Za-z0-9]{12,}/g,"<id>")+" HTTP "+r.status+" "+m);}return r.status===204?{}:r.json();
}
const get=id=>api("workflows/"+id);
const put=(id,w,settings)=>api("workflows/"+id+"?publishIfActive=false","PUT",{name:w.name,nodes:w.nodes,connections:w.connections,settings});
const publish=(id,versionId)=>api("workflows/"+id+"/publish","POST",{versionId});
const activeGraph=w=>{if(!w.activeVersion?.nodes||w.activeVersion.versionId!==w.activeVersionId)throw Error("Published graph cannot be proven");return graph(w.activeVersion);};
const log=o=>console.log(JSON.stringify(o));

const AF=(async()=>{}).constructor;
const compile=g=>{for(const n of g.nodes)if(typeof n.parameters?.jsCode==="string"&&n.parameters.jsCode.includes(MARK))new AF("$input","$json","$","$getWorkflowStaticData","$runIndex","$now","DateTime","$items","$node",n.parameters.jsCode);};
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());

// 1. Preflight in memory.
const daily=await get(DAILY);
if(!daily.active)throw Error("Daily workflow not active");
const dailyLive=activeGraph(daily);
const dailyCandidate=patchDaily(dailyLive);compile(dailyCandidate);const liveChanged=CHANGED;
const separated=daily.versionId!==daily.activeVersionId;
let draftCandidate=null,draftPatched=false;
if(separated){try{draftCandidate=patchDaily(graph(daily));compile(draftCandidate);draftPatched=true;}catch{draftCandidate=graph(daily);}}
const dc=diffNames(dailyCandidate,dailyLive);
log({preflight:true,activeVersion:daily.activeVersionId,changed:liveChanged,unpublishedDraft:separated,draftPatched,apply:APPLY});
if(!same(dc,Object.keys(liveChanged))||!equal(dailyCandidate.connections,dailyLive.connections))throw Error("Unexpected changes");
if(!APPLY){log({dryRun:true});process.exit(0);}

// 2. Wait until no daily run is in progress.
for(let i=0;i<40;i++){
  let busy=0;for(const s of ["running","waiting"]){try{const r=await api("executions?workflowId="+DAILY+"&status="+s+"&limit=5");busy+=(r.data||[]).length;}catch{}}
  if(!busy)break;if(i===39)throw Error("Daily run still in progress");
  log({waitingForRunToFinish:true});await new Promise(r=>setTimeout(r,30000));
}

// Guarded release for one workflow (same as part 1).
async function release(id,label,original,candidate,draft,settings){
  let staged=false,newVersion;
  try{
    const now=await get(id);
    if(now.versionId!==original.versionId||now.activeVersionId!==original.activeVersionId||!equal(graph(now),graph(original)))throw Error("Concurrent workflow edit");
    staged=true;
    await put(id,{...original,...candidate},settings);
    const s=await get(id);
    if(!equal(graph(s),candidate)){log({label,stageDiff:diffNames(graph(s),candidate)});throw Error("Stage verification failed");}
    newVersion=s.versionId;
    await publish(id,newVersion);
    const live=await get(id);
    if(!live.active||live.activeVersionId!==newVersion||!equal(activeGraph(live),candidate))throw Error("Publish readback failed");
    log({label,published:true,versionId:newVersion,previousActiveVersionId:original.activeVersionId});
    if(draft){await put(id,{...original,...draft},settings);const d=await get(id);if(d.activeVersionId!==newVersion||!equal(graph(d),draft))throw Error("Draft preservation failed");log({label,unrelatedDraftEditsPreserved:true,draftAlsoPatched:draftPatched});}
  }catch(err){
    console.error(label+" release failed; restoring: "+String(err.message));
    if(staged){try{
      const w=await get(id);
      if(![original.activeVersionId,newVersion].includes(w.activeVersionId))throw Error("Unrecognized state; refusing overwrite");
      if(w.activeVersionId!==original.activeVersionId)await publish(id,original.activeVersionId);
      await put(id,original,original.settings||{});
      const d=await get(id);
      if(d.activeVersionId!==original.activeVersionId||!equal(activeGraph(d),activeGraph(original)))throw Error("Original not restored");
      log({label,restored:true});
    }catch(e2){console.error(label+" restoration requires inspection: "+String(e2.message));}}
    throw Error(label+" release did not complete");
  }
}
await release(DAILY,"daily",daily,dailyCandidate,separated?draftCandidate:null,daily.settings||{});
log({done:true});
