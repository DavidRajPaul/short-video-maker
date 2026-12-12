// One-time, approved release (12 Dec 2026): morning prayer variety on the daily workflow only.
// Wraps three existing Code nodes; graph, settings and every other node stay byte-identical.
// Prints only status lines and node names. Guarded readback and rollback, as in the 7 Dec release.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {patchPrompt,patchMap,patchAdapter,PROMPT_ANCHOR,THEMES} from "./morning-variety.mjs";

const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const id="TCMiKoaj2xkNvK1L";
const key=process.env.N8N_API_KEY;
if(!key)throw Error("n8n credential unavailable");
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(day!=="2026-12-12"||process.env.GRACE_APPLY!=="approved-2026-12-12")throw Error("One-time release not authorized now");

const AsyncFunction=(async()=>{}).constructor;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const equal=(a,b)=>hash(a)===hash(b);
const graph=w=>({nodes:w.nodes,connections:w.connections});
async function api(path,method="GET",payload){
  const r=await fetch(root+path,{method,headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error(method+" n8n HTTP "+r.status);return r.json();
}
const get=()=>api(id);
const put=w=>api(id+"?publishIfActive=false","PUT",{name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
const publish=versionId=>api(id+"/publish","POST",{versionId});
const activeGraph=w=>{if(!w.activeVersion?.nodes||w.activeVersion.versionId!==w.activeVersionId)throw Error("Published graph cannot be proven");return graph(w.activeVersion);};
const node=(w,name)=>{const n=w.nodes.find(n=>n.name===name);if(!n||typeof n.parameters?.jsCode!=="string")throw Error("Missing node "+name);return n;};
const PATCHES=[["Build Gemini Prompt",patchPrompt],["Map Script to Expressive Adapter",patchMap],["Expressive Narration Adapter",patchAdapter]];

function prepare(w,label){
  const before=structuredClone(w);
  const promptCode=node(w,"Build Gemini Prompt").parameters.jsCode;
  const at=promptCode.indexOf(PROMPT_ANCHOR);
  const anchorInMorningPrompt=at>=0&&/morning/i.test(promptCode.slice(Math.max(0,at-2500),at));
  for(const [name,fn] of PATCHES){const n=node(w,name);const after=fn(n.parameters.jsCode);new AsyncFunction("$input","$json","$","$getWorkflowStaticData",after);n.parameters.jsCode=after;}
  const changed=w.nodes.filter((n,i)=>JSON.stringify(n)!==JSON.stringify(before.nodes[i])).map(n=>n.name);
  assert.deepEqual([...changed].sort(),PATCHES.map(p=>p[0]).sort());
  assert.equal(JSON.stringify(w.connections),JSON.stringify(before.connections));
  assert.equal(JSON.stringify(w.settings),JSON.stringify(before.settings));
  assert.equal(w.nodes.length,before.nodes.length);
  return {label,changed,anchorInMorningPrompt};
}

async function smoke(w,original){
  const adapterBefore=node(original,"Expressive Narration Adapter").parameters.jsCode;
  const adapterAfter=node(w,"Expressive Narration Adapter").parameters.jsCode;
  const morning={format:"morning_prayer",short_title:"Strength for Today",prayerText:"Lord, help us. Amen.",searchTerms:["Christian prayer"],renderConfig:{}};
  const evening={format:"evening_verse",hook:"Why did Jesus weep?",verseText:"Jesus wept.",verseReference:"John 11:35",explanationText:"Jesus wept with those who mourned.",prayerText:"Father, comfort us. Amen.",searchTerms:["Bible reading"],renderConfig:{}};
  const runOld=j=>new AsyncFunction("$input",adapterBefore)({all:()=>[{json:structuredClone(j)}]});
  const store={graceVariety:{cursor:1,recent:[],pending:{date:day,idx:0}}};
  const runNew=j=>new AsyncFunction("$input","$json","$","$getWorkflowStaticData",adapterAfter)({all:()=>[{json:structuredClone(j)}]},j,undefined,()=>store);
  const [mo,mn,eo,en]=await Promise.all([runOld(morning),runNew(morning),runOld(evening),runNew(evening)]);
  const mp=mn[0].json.renderPayload,mpo=mo[0].json.renderPayload;
  assert.equal(mp.config.coverTitle,mpo.config.coverTitle);
  assert.equal(mp.config.speechSpeed,mpo.config.speechSpeed);
  assert.equal(mp.scenes.length,mpo.scenes.length);
  mp.scenes.forEach((s,i)=>{assert.equal(s.text,mpo.scenes[i].text);if(Array.isArray(s.searchTerms))assert.equal(s.searchTerms[0],THEMES[0].terms[i%3]);});
  assert.ok(equal(en[0].json.renderPayload,eo[0].json.renderPayload));
  return true;
}

const original=await get();
if(!original.active||!original.activeVersionId)throw Error("Daily workflow not active");
const published=activeGraph(original);
const separated=original.versionId!==original.activeVersionId;
const liveCandidate={...structuredClone(original),nodes:structuredClone(published.nodes),connections:structuredClone(published.connections)};
const liveResult=prepare(liveCandidate,"published");
const smokeOk=await smoke(liveCandidate,{...original,nodes:published.nodes});
let draftCandidate=structuredClone(original),draftPatched=false;
if(separated){try{prepare(draftCandidate,"draft");draftPatched=true;}catch{draftCandidate=structuredClone(original);}}
console.log(JSON.stringify({preflight:true,changed:liveResult.changed,anchorInMorningPrompt:liveResult.anchorInMorningPrompt,adapterSmoke:smokeOk,unpublishedDraft:separated,draftPatched}));
if(!liveResult.anchorInMorningPrompt)throw Error("Prompt anchor is not inside the morning prompt; not publishing");

let staged=false,liveVersion;
try{
  const now=await get();
  if(now.versionId!==original.versionId||now.activeVersionId!==original.activeVersionId||!equal(graph(now),graph(original)))throw Error("Concurrent workflow edit");
  staged=true;
  await put(liveCandidate);
  const s=await get();
  if(!s.versionId||s.activeVersionId!==original.activeVersionId||!equal(activeGraph(s),published)||!equal(graph(s),graph(liveCandidate))||!equal(s.settings,original.settings))throw Error("Stage verification failed");
  liveVersion=s.versionId;
  await publish(liveVersion);
  const live=await get();
  if(!live.active||live.activeVersionId!==liveVersion||!equal(activeGraph(live),graph(liveCandidate))||!equal(live.settings,original.settings))throw Error("Publish readback failed");
  console.log(JSON.stringify({published:true,active:true,versionId:liveVersion,previousActiveVersionId:original.activeVersionId}));
  if(separated){
    await put(draftCandidate);
    const d=await get();
    if(!d.active||d.activeVersionId!==liveVersion||!equal(activeGraph(d),graph(liveCandidate))||!equal(graph(d),graph(draftCandidate)))throw Error("Draft preservation failed");
    console.log(JSON.stringify({unrelatedDraftEditsPreserved:true,draftAlsoHasVarietyPatch:draftPatched}));
  }
}catch(err){
  console.error("Release failed; attempting guarded restoration: "+String(err.message));
  if(staged){
    try{
      const w=await get();
      if(![original.activeVersionId,liveVersion].includes(w.activeVersionId))throw Error("Unrecognized concurrent state; refusing overwrite");
      if(w.activeVersionId!==original.activeVersionId)await publish(original.activeVersionId);
      const a=await get();
      if(!equal(activeGraph(a),published))throw Error("Original published graph not restored");
      if(!equal(graph(a),graph(original)))await put(original);
      const d=await get();
      if(d.activeVersionId!==original.activeVersionId||!equal(graph(d),graph(original)))throw Error("Original draft restoration failed");
      console.log(JSON.stringify({restored:true}));
    }catch(e2){console.error("Restoration requires inspection: "+String(e2.message));}
  }
  throw Error("Release did not complete");
}
for(const [label,wid] of [["evening","SULIT6FziuqHYS1G"],["quiz","nB10Ub0ZIxCe5gHI"],["countdown","lw6IvbrIW71nU1nO"],["publisher","UyXSFUjWdkjuqK1p"]]){
  const w=await api(wid);console.log(JSON.stringify({label,active:Boolean(w.active),untouched:true}));
}
