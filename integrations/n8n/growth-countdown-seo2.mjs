// SEO step v2: turns escaped line breaks in the card description into real ones. David's Dec 18 ask.
// Prints only status lines, node names, counts, titles and public post links. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {SEO,SEO_CODE,MARK_SEO,MARK_SEO_V1,MARK_RETRY} from "./growth-countdown-fix.mjs";
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const CHILD="lw6IvbrIW71nU1nO",DAILY="TCMiKoaj2xkNvK1L",FAILED_EXEC="2575";
const EXPECTED_ACTIVE="d4ab5d69-aba5-413f-83c7-fb4c1467f3c5";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-18-countdown-seo2";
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
if(child.activeVersionId!==EXPECTED_ACTIVE)throw Error("Countdown active version drift");
const live=activeGraph(child);
const cand=structuredClone(live);
const n=cand.nodes.find(x=>x.name===SEO);
if(!n||!String(n.parameters?.jsCode).includes(MARK_SEO_V1))throw Error("SEO v1 node not found");
n.parameters.jsCode=SEO_CODE;compile(cand);
const changed=diffNames(cand,live);
log({preflight:true,changed,apply:APPLY});
if(changed.length!==1||changed[0]!==SEO||!equal(cand.connections,live.connections))throw Error("Unexpected changes");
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
log({done:true});
