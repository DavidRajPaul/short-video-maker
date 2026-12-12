// Approved release (David, 12 Dec 2026, "Make all three live"), part 1 of 3: missed-post retry and alert.
// Creates "Missed Post Alerts" (error alert + 8:30 AM / 9:30 PM check for a PUBLISHED email),
// sets it as the error workflow of the daily and quiz workflows, adds one script retry and node retries.
// Prints only status lines and node names. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {buildAlerts,patchDaily,CHANGED,ALERT_NAME} from "./growth-retry.mjs";
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const DAILY="TCMiKoaj2xkNvK1L",QUIZ="nB10Ub0ZIxCe5gHI";
const EXPECTED_ACTIVE="ec0d6640-8c61-4560-8196-6b4929ff5074";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-12-growth-retry";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(!["2026-12-12","2026-12-13"].includes(day))throw Error("Release window closed");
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

// 1. Preflight: build everything in memory.
const daily=await get(DAILY);
if(!daily.active||daily.activeVersionId!==EXPECTED_ACTIVE)throw Error("Daily workflow active version drift");
const livePublished=activeGraph(daily);
const send=livePublished.nodes.find(n=>n.name==="SEND EMAIL");
const alertsDef=buildAlerts(send);
const liveCandidate=patchDaily(livePublished);
const separated=daily.versionId!==daily.activeVersionId;
let draftCandidate=graph(daily),draftPatched=false;
if(separated){try{draftCandidate=patchDaily(graph(daily));draftPatched=true;}catch{draftCandidate=graph(daily);}}
log({preflight:true,changedNodes:diffNames(liveCandidate,livePublished),expected:CHANGED,alertNodes:alertsDef.nodes.map(n=>n.name),unpublishedDraft:separated,draftDiffNodes:separated?diffNames(graph(daily),livePublished):[],draftPatched,apply:APPLY});
if(JSON.stringify(diffNames(liveCandidate,livePublished).sort())!==JSON.stringify([...CHANGED].sort()))throw Error("Unexpected node changes");
if(!APPLY){log({dryRun:true});process.exit(0);}

// 2. Wait until no daily run is in progress.
for(let i=0;i<40;i++){
  let busy=0;for(const s of ["running","waiting"]){try{const r=await api("executions?workflowId="+DAILY+"&status="+s+"&limit=5");busy+=(r.data||[]).length;}catch{}}
  if(!busy)break;if(i===39)throw Error("Daily run still in progress");
  log({waitingForRunToFinish:true});await new Promise(r=>setTimeout(r,30000));
}

// 3. Alerts workflow: create once, point its error workflow at itself, activate.
let alerts=(await api("workflows?name="+encodeURIComponent(ALERT_NAME))).data?.[0];
if(alerts){alerts=await get(alerts.id);if(!equal(alerts.nodes.map(n=>n.name).sort(),alertsDef.nodes.map(n=>n.name).sort()))throw Error("Existing alerts workflow differs");log({alertsWorkflow:"reused"});}
else{alerts=await api("workflows","POST",alertsDef);log({alertsWorkflow:"created"});}
const alertsId=alerts.id;
const activate=async()=>{alerts=await get(alertsId);if(alerts.active&&alerts.versionId===alerts.activeVersionId)return;try{await publish(alertsId,alerts.versionId);}catch(e){await api("workflows/"+alertsId+"/activate","POST");}alerts=await get(alertsId);};
await activate();
if(alerts.settings?.errorWorkflow!==alertsId){await put(alertsId,alerts,{...alertsDef.settings,errorWorkflow:alertsId});await activate();}
alerts=await get(alertsId);
if(!alerts.active)throw Error("Alerts workflow not active");
log({alertsActive:true,alertsSelfErrorWorkflow:alerts.settings?.errorWorkflow===alertsId});

// 4. Generic guarded release for one workflow.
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
    if(!live.active||live.activeVersionId!==newVersion||!equal(activeGraph(live),candidate)||live.settings?.errorWorkflow!==settings.errorWorkflow)throw Error("Publish readback failed");
    log({label,published:true,versionId:newVersion,previousActiveVersionId:original.activeVersionId,errorWorkflowSet:true});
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
await release(DAILY,"daily",daily,liveCandidate,separated?draftCandidate:null,{...(daily.settings||{}),errorWorkflow:alertsId});
const quiz=await get(QUIZ);
if(!quiz.active||quiz.versionId!==quiz.activeVersionId)throw Error("Quiz has an unpublished draft; leaving it alone");
await release(QUIZ,"quiz",quiz,activeGraph(quiz),null,{...(quiz.settings||{}),errorWorkflow:alertsId});
for(const [label,wid] of [["evening","SULIT6FziuqHYS1G"],["countdown","lw6IvbrIW71nU1nO"],["publisher","UyXSFUjWdkjuqK1p"]]){const w=await get(wid);log({label,active:Boolean(w.active),untouched:true});}
log({done:true});
