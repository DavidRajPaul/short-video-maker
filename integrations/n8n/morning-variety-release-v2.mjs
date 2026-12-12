// One-time, approved release (12 Dec 2026, v2): fixes from review on top of the v1 morning variety wrappers.
// Each of the three v1 nodes is unwrapped to its exact original code (proven by re-wrapping byte for byte),
// then wrapped with v2. Graph, settings and every other node stay identical. Prints only status lines and node names.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as v2 from "./morning-variety.mjs";
import * as v1 from "./morning-variety-v1.mjs";

const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const id="TCMiKoaj2xkNvK1L";
const EXPECTED_ACTIVE="0ba98f48-12bf-4ae3-a969-fe8ff40553bc";
const key=process.env.N8N_API_KEY;
if(!key)throw Error("n8n credential unavailable");
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(day!=="2026-12-12"||process.env.GRACE_APPLY!=="approved-2026-12-12-v2")throw Error("One-time release not authorized now");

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
const PATCHES=[["Build Gemini Prompt",v1.patchPrompt,v2.patchPrompt,true],["Map Script to Expressive Adapter",v1.patchMap,v2.patchMap,false],["Expressive Narration Adapter",v1.patchAdapter,v2.patchAdapter,false]];

function prepare(w){
  const before=structuredClone(w),originals={};
  for(const [name,p1,p2,isPrompt] of PATCHES){
    const n=node(w,name);
    const original=v2.unwrapV1(n.parameters.jsCode,p1,isPrompt);
    originals[name]=original;
    const after=p2(original);
    new AsyncFunction("$input","$json","$","$getWorkflowStaticData",after);
    n.parameters.jsCode=after;
  }
  const changed=w.nodes.filter((n,i)=>JSON.stringify(n)!==JSON.stringify(before.nodes[i])).map(n=>n.name);
  assert.deepEqual([...changed].sort(),PATCHES.map(p=>p[0]).sort());
  assert.equal(JSON.stringify(w.connections),JSON.stringify(before.connections));
  assert.equal(JSON.stringify(w.settings),JSON.stringify(before.settings));
  assert.equal(w.nodes.length,before.nodes.length);
  const prompt=originals["Build Gemini Prompt"],at=prompt.indexOf(v2.PROMPT_ANCHOR);
  return {changed,originals,anchorInMorningPrompt:at>=0&&/morning/i.test(prompt.slice(Math.max(0,at-2500),at))};
}

async function smoke(w,originals){
  const before=originals["Expressive Narration Adapter"],after=node(w,"Expressive Narration Adapter").parameters.jsCode;
  const morning={format:"morning_prayer",short_title:"Strength for Today",prayerText:"Lord, help us. Amen.",searchTerms:["Christian prayer"],renderConfig:{}};
  const evening={format:"evening_verse",hook:"Why did Jesus weep?",verseText:"Jesus wept.",verseReference:"John 11:35",explanationText:"Jesus wept with those who mourned.",prayerText:"Father, comfort us. Amen.",searchTerms:["Bible reading"],renderConfig:{}};
  const runOld=j=>new AsyncFunction("$input",before)({all:()=>[{json:structuredClone(j)}]});
  const runNew=j=>new AsyncFunction("$input","$json","$","$getWorkflowStaticData",after)({all:()=>[{json:structuredClone(j)}]},j,undefined,()=>({}));
  const [mo,mn,eo,en]=await Promise.all([runOld(morning),runNew(morning),runOld(evening),runNew(evening)]);
  const mp=mn[0].json.renderPayload,mpo=mo[0].json.renderPayload;
  const theme=v2.THEMES[1]; // smoke uses its own date-independent check below
  assert.equal(mp.config.coverTitle,mpo.config.coverTitle);
  assert.equal(mp.config.coverTitle,"Strength for Today");
  assert.equal(mp.config.speechSpeed,mpo.config.speechSpeed);
  assert.equal(mp.scenes.length,mpo.scenes.length);
  let themed=0;
  mp.scenes.forEach((s,i)=>{assert.equal(s.text,mpo.scenes[i].text);if(Array.isArray(s.searchTerms)){assert.ok(s.searchTerms.length<=3);if(v2.THEMES.some(t=>[t,t.off].filter(Boolean).some(v=>v.terms.includes(s.searchTerms[0]))))themed++;}});
  assert.ok(themed>0&&theme);
  assert.ok(equal(en[0].json.renderPayload,eo[0].json.renderPayload));
  return {thumbnailTextFollowsTitle:true,themedScenes:themed};
}

const original=await get();
if(!original.active||original.activeVersionId!==EXPECTED_ACTIVE)throw Error("Daily workflow active version drift");
const published=activeGraph(original);
const separated=original.versionId!==original.activeVersionId;
const liveCandidate={...structuredClone(original),nodes:structuredClone(published.nodes),connections:structuredClone(published.connections)};
const liveResult=prepare(liveCandidate);
const smokeResult=await smoke(liveCandidate,liveResult.originals);
let draftCandidate=structuredClone(original),draftPatched=false;
if(separated){try{prepare(draftCandidate);draftPatched=true;}catch{draftCandidate=structuredClone(original);}}
const titleReaders=published.nodes.filter(n=>!PATCHES.some(p=>p[0]===n.name)&&JSON.stringify(n.parameters??{}).includes("short_title")).map(n=>n.name);
console.log(JSON.stringify({preflight:true,changed:liveResult.changed,anchorInMorningPrompt:liveResult.anchorInMorningPrompt,...smokeResult,otherNodesReadingShortTitle:titleReaders,unpublishedDraft:separated,draftPatched}));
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
    console.log(JSON.stringify({unrelatedDraftEditsPreserved:true,draftAlsoHasV2:draftPatched}));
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
