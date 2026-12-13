// Release for David's request (13 Dec 2026, "Fix brain teaser posts").
// 1) Shared publisher: the quiz reference check accepts all 66 Bible books (was 18; Joshua and Ruth
//    quizzes were refused on Dec 2, 3 and 10). 2) Quiz: retries on the sheet read and the render call.
// Dry run unless GRACE_APPLY matches. Prints only status lines and node names. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {patchPublisher,patchQuiz,NEW_CHECK,OLD_CHECK,PUB_NODE,RETRY_NODES,captionOf} from "./teaser-fix.mjs";
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const PUB="UyXSFUjWdkjuqK1p",QUIZ="nB10Ub0ZIxCe5gHI";
const EXPECT_PUB=process.env.EXPECT_PUB||"",EXPECT_QUIZ=process.env.EXPECT_QUIZ||"";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-13-teaser-fix";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(!["2026-12-13","2026-12-14"].includes(day))throw Error("Release window closed");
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
const check=(c,d)=>Function("description","return "+c)(d);

// 1. Preflight
const pub=await get(PUB),quiz=await get(QUIZ);
if(!pub.active||!quiz.active)throw Error("Workflow not active");
const pubLive=activeGraph(pub),quizLive=activeGraph(quiz);
const pubCand=patchPublisher(pubLive),quizCand=patchQuiz(quizLive);
const pubDiff=diffNames(pubCand,pubLive),quizDiff=diffNames(quizCand,quizLive);
// Live bank check: every quiz caption passes the new rule; list the ones the old rule refuses.
const chooser=quizLive.nodes.find(n=>n.name==="Choose Unused Verified Puzzle");const code=String(chooser?.parameters?.jsCode||"");
const bs=code.indexOf("const BANK=[");const be=code.indexOf("]];",bs);if(bs<0||be<0)throw Error("Quiz bank not found");
const bank=JSON.parse(code.slice(bs+11,be+2));
const newFail=bank.filter(p=>check(NEW_CHECK,captionOf(p))).map(p=>p[0]);
const oldFail=bank.filter(p=>check(OLD_CHECK,captionOf(p))).map(p=>p[0]);
const pubSep=pub.versionId!==pub.activeVersionId,quizSep=quiz.versionId!==quiz.activeVersionId;
log({preflight:true,day,pubActive:pub.activeVersionId,quizActive:quiz.activeVersionId,pubChanged:pubDiff,quizChanged:quizDiff,pubDraft:pubSep,quizDraft:quizSep,bank:bank.length,oldRuleRefuses:oldFail,newRuleRefuses:newFail,apply:APPLY});
if(JSON.stringify(pubDiff)!==JSON.stringify([PUB_NODE]))throw Error("Unexpected publisher changes");
if(JSON.stringify([...quizDiff].sort())!==JSON.stringify(RETRY_NODES.map(r=>r[0]).sort()))throw Error("Unexpected quiz changes");
if(newFail.length)throw Error("New rule still refuses bank entries");
if(!APPLY){log({dryRun:true});process.exit(0);}
if(pub.activeVersionId!==EXPECT_PUB||quiz.activeVersionId!==EXPECT_QUIZ)throw Error("Active version drift since dry run");
if(pubSep||quizSep)throw Error("Unpublished draft present; leaving workflows alone");

// 2. Wait until nothing that uses the publisher is running.
const busyIds=[PUB,QUIZ,"TCMiKoaj2xkNvK1L","SULIT6FziuqHYS1G","lw6IvbrIW71nU1nO"];
for(let i=0;i<40;i++){
  let busy=0;for(const id of busyIds)for(const s of ["running","waiting"]){try{const r=await api("executions?workflowId="+id+"&status="+s+"&limit=5");busy+=(r.data||[]).length;}catch{}}
  if(!busy)break;if(i===39)throw Error("A run is still in progress");
  log({waitingForRunToFinish:true});await new Promise(r=>setTimeout(r,30000));
}

async function release(id,label,original,candidate){
  let staged=false,newVersion;
  try{
    const now=await get(id);
    if(now.versionId!==original.versionId||now.activeVersionId!==original.activeVersionId||!equal(graph(now),graph(original)))throw Error("Concurrent workflow edit");
    staged=true;
    await put(id,{...original,...candidate},original.settings||{});
    const s=await get(id);
    if(!equal(graph(s),candidate)){log({label,stageDiff:diffNames(graph(s),candidate)});throw Error("Stage verification failed");}
    newVersion=s.versionId;
    await publish(id,newVersion);
    const live=await get(id);
    if(!live.active||live.activeVersionId!==newVersion||!equal(activeGraph(live),candidate))throw Error("Publish readback failed");
    if((original.settings?.errorWorkflow||"")!==(live.settings?.errorWorkflow||""))throw Error("Error workflow setting changed");
    log({label,published:true,versionId:newVersion,previousActiveVersionId:original.activeVersionId});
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
await release(PUB,"publisher",pub,pubCand);
await release(QUIZ,"quiz",quiz,quizCand);
const p2=await get(PUB);const n=activeGraph(p2).nodes.find(x=>x.name===PUB_NODE);
log({verifyPublisherCheck:String(n.parameters.jsCode).includes(NEW_CHECK)&&!String(n.parameters.jsCode).includes(OLD_CHECK)});
log({done:true});
