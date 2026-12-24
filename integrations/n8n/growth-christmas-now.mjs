// Posts today's Christmas Day wish now (David's Dec 25 ask): adds a one-time schedule a few minutes ahead, waits for the run, then removes it.
// Prints only status lines, node names, counts, titles and public post links. Guarded readback and rollback.
import {createHash} from "node:crypto";
import {randomUUID} from "node:crypto";
const MARK_SEO="grace-growth early-christmas-input",MARK_RETRY=MARK_SEO;
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const CHILD="lw6IvbrIW71nU1nO",DAILY="TCMiKoaj2xkNvK1L",FAILED_EXEC="2575";
const EXPECTED_ACTIVE="1d62f071-d098-4fa4-85bb-4cfed595ada4";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const APPLY=process.env.GRACE_APPLY==="approved-2026-12-25-post-now";
const RETRY=process.env.GRACE_RETRY==="approved-2026-12-18-repost-countdown";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(!["2026-12-25"].includes(day))throw Error("Release window closed");
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const equal=(a,b)=>hash(a)===hash(b);
const graph=w=>({nodes:w.nodes,connections:w.connections});
const norm=g=>({nodes:g.nodes.map(n=>{const {webhookId,...r}=n;return r;}),connections:g.connections});
const keyDiff=(a,b)=>{const out={};for(const n of a.nodes){const m=b.nodes.find(x=>x.name===n.name);if(!m){out[n.name]="missing";continue;}const ks=[...new Set([...Object.keys(n),...Object.keys(m)])].filter(k=>hash(n[k])!==hash(m[k]));if(ks.length)out[n.name]=ks;}return out;};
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
const compile=g=>{for(const n of g.nodes)if(typeof n.parameters?.jsCode==="string"&&(n.parameters.jsCode.includes(MARK_RETRY)||n.parameters.jsCode.includes(MARK_SEO)))new AF("$input","$json","$","$runIndex","$now","$getWorkflowStaticData",n.parameters.jsCode);};

// 1. Preflight in memory.
const child=await get(CHILD);
if(child.activeVersionId!==EXPECTED_ACTIVE)throw Error("Countdown active version drift");
const live=activeGraph(child);
const src=await api("executions/2647?includeData=true");
const entryItem=src.data?.resultData?.runData?.["When called by afternoon quote"]?.[0]?.data?.main?.[0]?.[0]?.json;
if(!entryItem||entryItem.date!=="2026-12-21")throw Error("Reference run input not found");
const item={...entryItem,date:"2026-12-25",run_date:new Date().toISOString(),run_id:"early-xmas-"+Date.now().toString(36)};
const at=new Date(Date.now()+4*60000);const ist=new Date(at.getTime()+5.5*3600000);
const H=ist.getUTCHours(),M=ist.getUTCMinutes();
if(ist.getUTCDate()!==25||ist.getUTCMonth()!==11)throw Error("Not Dec 25 in India");
const choose=live.nodes.find(n=>n.name==="Choose Unused Verified Puzzle");if(!choose)throw Error("Missing Choose");
const cand=structuredClone(live);
cand.nodes.push({id:randomUUID(),name:"Early Christmas Day Post (one time)",type:"n8n-nodes-base.scheduleTrigger",typeVersion:1.2,position:[choose.position[0]-440,choose.position[1]+380],parameters:{rule:{interval:[{field:"cronExpression",expression:`0 ${M} ${H} 25 12 *`}]}}});
cand.nodes.push({id:randomUUID(),name:"Early Christmas Day Input",type:"n8n-nodes-base.code",typeVersion:2,position:[choose.position[0]-220,choose.position[1]+380],parameters:{jsCode:`/* ${MARK_SEO} (2026-12-25): one-time early post, removed after it runs */\nconst now = new Date(); const ist = new Date(now.getTime() + 19800000);\nif (ist.toISOString().slice(0, 10) !== '2026-12-25') return [];\nreturn [{ json: ${JSON.stringify(item)} }];`}});
cand.connections["Early Christmas Day Post (one time)"]={main:[[{node:"Early Christmas Day Input",type:"main",index:0}]]};
cand.connections["Early Christmas Day Input"]={main:[[{node:choose.name,type:"main",index:0}]]};
compile(cand);
log({preflight:true,runsAtIST:`${String(H).padStart(2,"0")}:${String(M).padStart(2,"0")}`,apply:APPLY});
if(!APPLY){log({dryRun:true});process.exit(0);}
async function swap(from,to,label){
  const now=await get(CHILD);
  if(now.activeVersionId!==from.activeVersionId)throw Error(label+": concurrent workflow edit");
  await put(CHILD,{...from,...to},from.settings||{});
  const s=await get(CHILD);if(!equal(norm(graph(s)),norm(to))){log({label,stageKeyDiff:keyDiff(graph(s),to)});throw Error(label+": stage verification failed");}
  await publish(CHILD,s.versionId);
  const l=await get(CHILD);if(!l.active||l.activeVersionId!==s.versionId||!equal(norm(activeGraph(l)),norm(to)))throw Error(label+": publish readback failed");
  log({label,published:true,versionId:s.versionId});return l;
}
let added;
try{added=await swap(child,cand,"add one-time schedule");}
catch(err){console.error(red(err.message));try{const w=await get(CHILD);if(w.activeVersionId!==child.activeVersionId)await publish(CHILD,child.activeVersionId);await put(CHILD,child,child.settings||{});log({restored:true});}catch(e2){console.error("restore needs inspection: "+red(e2.message));}process.exit(1);}
// 2. Wait for the one-time run, then remove the schedule whatever happens.
const t0=Date.now();let run=null;
try{
  for(let i=0;i<90;i++){
    const ex=((await api("executions?workflowId="+CHILD+"&limit=5")).data||[]).filter(k=>Date.parse(k.startedAt)>=t0-60000&&k.mode==="trigger");
    if(ex.length){run=ex[0];if(run.stoppedAt||["success","error","crashed"].includes(run.status))break;}
    await sleep(15000);
  }
}finally{
  try{await swap(added,live,"remove one-time schedule");}catch(e){console.error("REMOVE FAILED, needs attention: "+red(e.message));}
}
if(!run){log({ran:false});process.exit(1);}
const d=await api("executions/"+run.id+"?includeData=true");const rd=d.data?.resultData?.runData||{};
log({run:run.id,status:run.status,startedAt:run.startedAt,stoppedAt:run.stoppedAt,lastNode:d.data?.resultData?.lastNodeExecuted,error:red(d.data?.resultData?.error?.message)});
const seo=rd["SEO Countdown Metadata"]?.at(-1)?.data?.main?.[0]?.[0]?.json?.publisherInput;if(seo)log({title:seo.title,tags:(seo.tags||[]).length,firstLine:String(seo.description||"").split("\n")[0]});
const linkRe=/https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com)\/[^\s"'<>\\]+/g;
for(const p of ["youtube","facebook","instagram"]){const runs=rd["Record "+p+" Delivery Result"]||[];const j=runs.at(-1)?.data?.main?.[0]?.[0]?.json||{};log({platform:p,status:j.status??null,error:j.error?red(j.error.message||j.error):null,links:[...new Set(JSON.stringify(j).match(linkRe)||[])]});}
log({done:true});
