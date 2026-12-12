// One-time, approved release (12 Dec 2026, v3): title correction moved to Parse Script as well,
// so YouTube, Facebook and Instagram titles match the thumbnail. Prompt and footage nodes stay byte-identical.
// Prints only status lines and node names. Guarded readback and rollback.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as v3 from "./morning-variety.mjs";
import * as v2 from "./morning-variety-v2.mjs";

const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const id="TCMiKoaj2xkNvK1L";
const EXPECTED_ACTIVE="8e1dbe09-3940-45c0-affe-0576fcdffc17";
const key=process.env.N8N_API_KEY;
if(!key)throw Error("n8n credential unavailable");
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(day!=="2026-12-12"||process.env.GRACE_APPLY!=="approved-2026-12-12-v3")throw Error("One-time release not authorized now");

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
function unwrap(code,patch,isPrompt){
  const head="const __gvOut = await (async () => {\n",a=code.indexOf(head),b=code.indexOf("\n})();\n\nconst __GV_THEMES=");
  if(a<0||b<a)throw Error("Not a wrapped node");
  let original=code.slice(a+head.length,b);
  if(isPrompt)original=original.replace(v3.PROMPT_ANCHOR+" "+v3.TOKEN,v3.PROMPT_ANCHOR);
  if(patch(original)!==code)throw Error("Unwrap did not round-trip");
  return original;
}

function prepare(w){
  const before=structuredClone(w);
  // Unchanged nodes: prove the live v2 code equals what v3 would produce.
  for(const [name,p2,p3,isPrompt] of [["Build Gemini Prompt",v2.patchPrompt,v3.patchPrompt,true],["Expressive Narration Adapter",v2.patchAdapter,v3.patchAdapter,false]]){
    const code=node(w,name).parameters.jsCode;assert.equal(p3(unwrap(code,p2,isPrompt)),code,name+" would change");
  }
  const map=node(w,"Map Script to Expressive Adapter");
  map.parameters.jsCode=v3.patchMap(unwrap(map.parameters.jsCode,v2.patchMap,false));
  const parse=node(w,"Parse Script");
  const parseOriginal=parse.parameters.jsCode;
  if(parseOriginal.includes("grace-variety v"))throw Error("Parse Script already wrapped");
  parse.parameters.jsCode=v3.patchParse(parseOriginal);
  for(const n of [map,parse])new AsyncFunction("$input","$json","$","$getWorkflowStaticData",n.parameters.jsCode);
  const changed=w.nodes.filter((n,i)=>JSON.stringify(n)!==JSON.stringify(before.nodes[i])).map(n=>n.name);
  assert.deepEqual([...changed].sort(),["Map Script to Expressive Adapter","Parse Script"]);
  assert.equal(JSON.stringify(w.connections),JSON.stringify(before.connections));
  assert.equal(JSON.stringify(w.settings),JSON.stringify(before.settings));
  assert.equal(w.nodes.length,before.nodes.length);
  return {changed,parseMentionsShortTitle:parseOriginal.includes("short_title"),parseMentionsFormat:/\bformat\b/.test(parseOriginal)};
}

const original=await get();
if(!original.active||original.activeVersionId!==EXPECTED_ACTIVE)throw Error("Daily workflow active version drift");
const published=activeGraph(original);
const separated=original.versionId!==original.activeVersionId;
const liveCandidate={...structuredClone(original),nodes:structuredClone(published.nodes),connections:structuredClone(published.connections)};
const liveResult=prepare(liveCandidate);
let draftCandidate=structuredClone(original),draftPatched=false;
if(separated){try{prepare(draftCandidate);draftPatched=true;}catch{draftCandidate=structuredClone(original);}}
console.log(JSON.stringify({preflight:true,...liveResult,unpublishedDraft:separated,draftPatched}));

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
    console.log(JSON.stringify({unrelatedDraftEditsPreserved:true,draftAlsoHasV3:draftPatched}));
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
