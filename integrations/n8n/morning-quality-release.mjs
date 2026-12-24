// Christmas day morning-only release. No renderer invocation or social publication.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {wrap,MARK,norm,themeFor,verifyFinal} from "./morning-quality.mjs";
const ID="TCMiKoaj2xkNvK1L",ROOT="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const EXPECTED="04acf554-1458-4556-bbf3-f082851d2de1";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const apply=process.env.GRACE_APPLY==="morning-quality-2026-12-25";
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(apply&&today!=="2026-12-25")throw Error("Release outside authorized date");
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const equal=(a,b)=>hash(a)===hash(b);
const graph=w=>({nodes:w.nodes,connections:w.connections});
const stages=[["Build Gemini Prompt","prompt"],["Parse Script","parse"],["Map Script to Expressive Adapter","map"],["Expressive Narration Adapter","adapter"],["Validate and Apply Narration","validate"]];
const AsyncFunction=(async()=>{}).constructor;
async function api(path,method="GET",payload){const r=await fetch(ROOT+path,{method,headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(method+" n8n HTTP "+r.status);return r.json();}
const get=()=>api("workflows/"+ID);
const put=w=>api("workflows/"+ID+"?publishIfActive=false","PUT",{name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
const publish=versionId=>api("workflows/"+ID+"/publish","POST",{versionId});
const activeGraph=w=>{if(!w.active||w.activeVersion?.versionId!==w.activeVersionId||!w.activeVersion?.nodes)throw Error("Published graph not proven");return graph(w.activeVersion)};
const node=(w,name)=>{const n=w.nodes.find(n=>n.name===name);if(!n||typeof n.parameters?.jsCode!=="string")throw Error("Missing node "+name);return n;};
function prepare(w){const old=structuredClone(w);
 for(const [name,stage] of stages){const n=node(w,name);if(n.type!=="n8n-nodes-base.code"||n.parameters.mode==="runOnceForEachItem")throw Error("Code mode drift "+name);if(stage!=="validate"&&!n.parameters.jsCode.includes("grace-variety v2"))throw Error("Unexpected live variety version "+name);let code=n.parameters.jsCode;if(stage==="validate"){const old="if(p.config?.narrationProfile?.mood!==\'uplifting\'||p.config?.narrationProfile?.intensity!==75)throw new Error(\'Narration profile mismatch\');";if(code.split(old).length!==2)throw Error("Narration profile guard drift");code=code.replace(old,"if(d.format===\'morning_prayer\'&&d.morningQuality){const gentle=[8,9,10,11,14,27].includes(d.morningQuality.index);if(p.config?.narrationProfile?.mood!==(gentle?\'reflective\':\'warm\')||p.config?.narrationProfile?.intensity!==65)throw new Error(\'Morning narration profile mismatch\');}else "+old);}n.parameters.jsCode=wrap(code,stage);new AsyncFunction("$input","$json","$","$getWorkflowStaticData","$node","$items","$now","$execution","$item",n.parameters.jsCode);}
 assert.deepEqual(w.nodes.filter((n,i)=>!equal(n,old.nodes[i])).map(n=>n.name).sort(),stages.map(s=>s[0]).sort());
 assert.ok(equal(w.connections,old.connections)&&equal(w.settings,old.settings)&&w.nodes.length===old.nodes.length);
 return w;
}
const execution=await api("executions/2712?includeData=true");
const data=execution.data?.resultData?.runData||{};
const saved=n=>structuredClone(data[n]?.at(-1)?.data?.main?.[0]||[]);
const base=saved("Parse Script")[0]?.json;
assert.equal(base?.format,"morning_prayer","Saved fixture must be morning");
function adjust(items,date){return structuredClone(items).map(it=>{if(it?.json?.format==="morning_prayer"&&it.json.run_date)it.json.run_date=date+"T01:30:00.000Z";return it;});}
async function exercise(candidate,date,label){
 const outputs=new Map(),sd={};
 const fetchItems=n=>outputs.get(n)||adjust(saved(n),date);
 const ref=n=>({all:()=>fetchItems(n),first:()=>fetchItems(n)[0],last:()=>fetchItems(n).at(-1),item:fetchItems(n)[0]});
 function originalInput(n,fallback){const prior=data[n]?.at(-1)?.source?.[0]?.previousNode;return fetchItems(prior||fallback);}
 async function run(name,items,codeOverride){
  const fn=new AsyncFunction("$input","$json","$","$getWorkflowStaticData","$node","$items","$now","$execution","$item",codeOverride??node(candidate,name).parameters.jsCode);
  const inp={all:()=>items,first:()=>items[0],last:()=>items.at(-1),item:items[0]};
  try{const v=await fn(inp,items[0]?.json,ref,()=>sd,new Proxy({},{get:(_,n)=>({json:fetchItems(n)[0]?.json})}),n=>fetchItems(n),new Date(date+"T01:30:00Z"),{id:"offline-contract"},i=>({$json:items[i??0]?.json,$node:new Proxy({},{get:(_,n)=>({json:fetchItems(n)[i??0]?.json})})}));assert.ok(Array.isArray(v)&&v[0]?.json,"Missing node output");outputs.set(name,v);return v;}
  catch(e){console.error("CONTRACT FAIL "+name+": "+e.name+" "+String(e.message).replace(/https?:\/\/\S+/g,"[redacted]").slice(0,180));throw Error("Offline node contract failed: "+name);}
 }
 const p=await run("Build Gemini Prompt",originalInput("Build Gemini Prompt","Normalize Verse"));
 assert.ok(p[0].json.gemini_prompt.includes("FINAL MORNING EDITORIAL RULE"));
 // Exercise actual parser with saved model reply, never an actual model request.
 const parsed=await run("Parse Script",originalInput("Parse Script","Gemini Generate Script"));
 const q=parsed[0].json.morningQuality;assert.ok(q&&q.index===themeFor(date).i);assert.ok(q.source==="reviewed"||q.source==="validated");
 const movie=await run("Build Movie Payload",parsed);
 const mapped=await run("Map Script to Expressive Adapter",movie);
 assert.equal(norm(mapped[0].json.prayerText),norm(q.text),"Mapper text");
 const narrated=await run("Expressive Narration Adapter",mapped);
 const final=await run("Validate and Apply Narration",narrated);
 verifyFinal(final[0].json);
 assert.equal(final[0].json.narrationValidation?.readyToPublish,true);
 assert.equal(final[0].json.videoRequest.config.voice,saved("Validate and Apply Narration")[0].json.videoRequest.config.voice);
 console.log(JSON.stringify({contract:label,date,themeIndex:q.index,source:q.source,spokenWords:q.text.split(/\s+/).length,delivery:final[0].json.videoRequest.scenes[0].narration.segments.map(s=>s.delivery),speed:final[0].json.videoRequest.config.speechSpeed,readyToPublish:true,voicePreserved:true}));
}
const original=await get();
if(original.activeVersionId!==EXPECTED)throw Error("Active workflow drift; no update");
const published=activeGraph(original),separated=original.versionId!==original.activeVersionId;
const validatorCode=node(published,"Validate and Apply Narration").parameters.jsCode;
for(const needle of ["Narration profile mismatch","Speech speed","speechSpeed","narrationProfile"]){const i=validatorCode.indexOf(needle);if(i>=0){const part=validatorCode.slice(Math.max(0,i-250),i+100);if(!/https?:|credential|password|token|apiKey|secret/i.test(part))console.log("VALIDATOR_CONSTRAINT "+JSON.stringify(part));}}
const live=prepare({...structuredClone(original),...structuredClone(published)});
const draft=separated?prepare(structuredClone(original)):null;
await exercise(live,"2026-12-24","published regression");
await exercise(live,"2026-12-25","Christmas morning");
if(draft)await exercise(draft,"2026-12-25","preserved draft");
console.log(JSON.stringify({preflight:true,activeVersionId:original.activeVersionId,draftVersionId:original.versionId,changedNodes:stages.map(s=>s[0]),graphUnchanged:true,liveCandidateDigest:hash(graph(live)),draftCandidateDigest:draft?hash(graph(draft)):null}));
if(!apply)process.exit(0);
if(process.env.EXPECTED_CANDIDATE!==hash(graph(live)))throw Error("Dry-run candidate digest mismatch");
if(process.env.EXPECTED_DRAFT_CANDIDATE!==(draft?hash(graph(draft)):"none"))throw Error("Dry-run draft candidate digest mismatch");
let staged=false,liveVersion;
try{
 const now=await get();assert.equal(now.versionId,original.versionId);assert.equal(now.activeVersionId,original.activeVersionId);assert.ok(equal(graph(now),graph(original))&&equal(activeGraph(now),published));
 staged=true;await put(live);
 const a=await get();liveVersion=a.versionId;assert.ok(liveVersion&&a.activeVersionId===original.activeVersionId&&equal(graph(a),graph(live))&&equal(activeGraph(a),published)&&equal(a.settings,original.settings),"Stage verification");
 await publish(liveVersion);const b=await get();assert.ok(b.activeVersionId===liveVersion&&equal(activeGraph(b),graph(live))&&equal(b.settings,original.settings),"Published readback");
 if(draft){await put(draft);const d=await get();assert.ok(d.activeVersionId===liveVersion&&equal(activeGraph(d),graph(live))&&equal(graph(d),graph(draft)),"Draft preservation");}
 console.log(JSON.stringify({published:true,activeVersionId:liveVersion,previousActiveVersionId:original.activeVersionId,draftPreserved:!!draft,changedNodes:stages.map(s=>s[0]),publicationTriggered:false}));
}catch(e){
 console.error("Release error; guarded restoration");
 if(staged){const a=await get();if(![original.activeVersionId,liveVersion].includes(a.activeVersionId))throw Error("Concurrent state; refused overwrite");if(a.activeVersionId!==original.activeVersionId)await publish(original.activeVersionId);const b=await get();if(!equal(activeGraph(b),published))throw Error("Restore active failed");if(!equal(graph(b),graph(original)))await put(original);const c=await get();if(c.activeVersionId!==original.activeVersionId||!equal(graph(c),graph(original)))throw Error("Restore draft failed");console.log("Original active and draft restored");}
 throw Error("Release failed; not activated");
}
