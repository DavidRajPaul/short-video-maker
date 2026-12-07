// One-time, approved release. Exact reviewed node digests, graph preservation, readback and rollback.
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const ids={daily:"TCMiKoaj2xkNvK1L",evening:"SULIT6FziuqHYS1G"};
const key=process.env.N8N_API_KEY;
if(!key)throw Error("n8n credential unavailable");
const get=async id=>{const r=await fetch(root+id,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("n8n read failed "+r.status);return r.json();};
const replace=(code,from,to,label)=>{if(code.split(from).length!==2)throw Error("Live code drift: "+label);return code.replace(from,to);};
function node(w,name){const n=w.nodes.find(n=>n.name===name);if(!n||typeof n.parameters?.jsCode!=="string")throw Error("Missing node "+name);return n;}
function edit(w,name,fn){const n=node(w,name),before=n.parameters.jsCode,after=fn(before);if(before===after)throw Error("No change: "+name);new Function("$input","$json","$",after);n.parameters.jsCode=after;}
function prepare(w,label){
 const before=structuredClone(w);
 const morning=label==="daily";
 edit(w,"Build Gemini Prompt",s=>{
   if(morning)s=replace(s,"Use 26 to 42 spoken words total. Open with a specific honest hook.","Use 26 to 42 spoken words total. Start with a concrete relatable situation or emotional question, not a generic greeting. Write a new situation-specific prayer, avoiding repetitive phrasing and generic assurances. Use a distinctive 3–7 word emotional headline.",label+" morning prompt");
   s=replace(s,"The original source Bible verse will be spoken verbatim FIRST by the renderer.","Begin with a concise question directly supported by the supplied passage (end the hook with ?). Then the original source Bible verse will be spoken verbatim before any explanation. Never claim Scripture states an unstated motive.",label+" verse prompt");
   s=replace(s,"No hooks spoken before the scripture,","No other commentary before the scripture,",label+" verse sequence prompt");
   s=replace(s,"Use distinct Christian-relevant footage in every scene: Bible, church, cross, worship, liturgy, or Christian prayer.","Prefer relevant cinematic stock footage or Christian imagery, using literal symbolic subjects from the passage; no actors presented as biblical persons.",label+" footage prompt");
   return s;
 });
 edit(w,"Map Script to Expressive Adapter",s=>{
   s=replace(s,"speechSpeed:0.9,musicVolume:","speechSpeed:format==='morning_prayer'?0.85:0.9,musicVolume:",label+" mapper speed");
   s=replace(s,"sceneSearchTerms:{scripture:pickTerms('scene3'),","sceneSearchTerms:{hook:pickTerms('scene1','scene3'),scripture:pickTerms('scene3'),",label+" hook terms");
   return s;
 });
 edit(w,"Expressive Narration Adapter",s=>{
   s=replace(s,"speechSpeed:0.9,voice:","speechSpeed:d.format==='morning_prayer'?0.85:0.9,voice:",label+" adapter speed");
   s=replace(s,"config.strictChristianVisuals=true;scenes=[scene(verse,","config.strictChristianVisuals=false;const rawHook=String(d.hook??'').trim();const hook=rawHook.endsWith('?')?requiredText(rawHook,'hook'):'What does '+config.coverSubtitle+' teach us?';config.coverTitle=hook.length<=60?hook:String(d.short_title||config.coverSubtitle).slice(0,60);const remainder=explanation.startsWith(rawHook+' ')&&rawHook?explanation.slice(rawHook.length).trim():explanation;scenes=[scene(hook,terms(d,'hook'),'reflective',250),scene(verse,",label+" hook and Scripture");
   s=replace(s,"scene(explanation,terms(d,'explanation')","scene(remainder,terms(d,'explanation')",label+" remove repeated hook");
   s=replace(s,"scriptureFirst:d.format==='evening_verse'","scriptureBeforeExplanation:d.format==='evening_verse'",label+" validation marker");
   if(morning)s=replace(s,"scenes=[scene(prayer,terms(d,'prayer'),","if(d.format==='morning_prayer'&&d.short_title)config.coverTitle=String(d.short_title).replace(/^PRAYER:\\s*/i,'').trim().slice(0,60);scenes=[scene(prayer,terms(d,'prayer'),",label+" morning cover");
   return s;
 });
 edit(w,"Validate and Apply Narration",s=>replace(s,"if(p.scenes[0]?.text!==d.verseText) throw new Error('The exact cleaned Scripture must be the first spoken scene');","if(!p.scenes[0]?.text?.endsWith('?')||p.scenes[1]?.text!==d.verseText) throw new Error('Question followed immediately by exact cleaned Scripture required');",label+" validator"));
 if(!morning)for(const name of ["Validate Gemini","Validate Groq","Validate OpenRouter"])edit(w,name,s=>replace(s,"words(p.hook)>9 ||","words(p.hook)>9 || !String(p.hook).trim().endsWith('?') ||",name+" question guard"));
 const changed=w.nodes.filter((n,i)=>JSON.stringify(n)!==JSON.stringify(before.nodes[i])).map(n=>n.name);
 assert.equal(JSON.stringify(w.connections),JSON.stringify(before.connections));
 assert.equal(JSON.stringify(w.settings),JSON.stringify(before.settings));
 assert.equal(w.nodes.length,before.nodes.length);
 const code=node(w,"Expressive Narration Adapter").parameters.jsCode;
 const execute=new Function("$input",code);
 const sample={format:"evening_verse",hook:"Why did Jesus weep?",verseText:"Jesus wept.",verseReference:"John 11:35",explanationText:"Jesus wept with those who mourned.",prayerText:"Father, comfort us. Amen.",searchTerms:["Bible reading"],renderConfig:{}};
 const p=execute({all:()=>[{json:sample}]})[0].json.renderPayload;
 assert.equal(p.scenes[0].text,sample.hook);assert.equal(p.scenes[1].text,sample.verseText);assert.equal(p.config.speechSpeed,.9);
 if(morning){const m=execute({all:()=>[{json:{format:"morning_prayer",short_title:"Strength for Today",prayerText:"Lord, help us. Amen.",searchTerms:["Christian prayer"],renderConfig:{}}}]})[0].json.renderPayload;assert.equal(m.config.speechSpeed,.85);assert.equal(m.config.coverTitle,"Strength for Today");}
 return {label,changed,active:w.active,nodeCount:w.nodes.length,graphUnchanged:true,previewOnly:true,candidateDigest:createHash("sha256").update(JSON.stringify(w.nodes)).digest("hex")};
}

// Publish a separately reviewed active graph, preserving unrelated draft edits.
const expected={
 daily:{draft:"74db00b0-b3f1-4247-b86e-698628ba9bb7",active:"54980a60-fd14-4b5a-ac4a-47c60e6eab93",candidate:"cd5389c1481c9e8e9db08f3a051721c06f93229d68c2a1613169c109d42ad64a"},
 evening:{draft:"ca19a2c7-67ed-4c1f-bb6f-d005b33d8d86",active:"ca19a2c7-67ed-4c1f-bb6f-d005b33d8d86",candidate:"0908b90cb2548b0591d2fe3949fb9c46635f44f306b92d749df9922952b7b7df"}
};
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const hash=x=>createHash("sha256").update(JSON.stringify(canon(x))??"undefined").digest("hex");
const graph=w=>({nodes:w.nodes,connections:w.connections});
const equal=(a,b)=>hash(a)===hash(b);
const body=w=>({name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
const put=async(id,w)=>api(id+"?publishIfActive=false","PUT",body(w));
const publish=async(id,versionId)=>api(id+"/publish","POST",{versionId});
async function api(path,method,payload){
 const r=await fetch(root+path,{method,headers:{"X-N8N-API-KEY":key,"Content-Type":"application/json"},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error(method+" n8n HTTP "+r.status);return r.json();
}
const activeGraph=w=>{if(!w.activeVersion?.nodes||w.activeVersion.versionId!==w.activeVersionId)throw Error("Published graph cannot be proven");return graph(w.activeVersion);};
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(day!=="2026-12-07"||process.env.GRACE_APPLY!=="approved-2026-12-07")throw Error("One-time release not authorized now");
const entries=[];
for(const [label,id] of Object.entries(ids)){
 const original=await get(id),e=expected[label];
 if(!original.active||original.activeVersionId!==e.active||original.versionId!==e.draft)throw Error(label+" version drift");
 const published=activeGraph(original);
 const draftCandidate=structuredClone(original),draftResult=prepare(draftCandidate,label);
 if(draftResult.candidateDigest!==e.candidate)throw Error(label+" reviewed draft digest changed");
 const liveCandidate={...structuredClone(original),nodes:structuredClone(published.nodes),connections:structuredClone(published.connections)};
 const liveResult=prepare(liveCandidate,label);
 if(!equal(draftResult.changed,liveResult.changed))throw Error(label+" editorial scope differs");
 for(const name of liveResult.changed){
  if(node(liveCandidate,name).parameters.jsCode!==node(draftCandidate,name).parameters.jsCode)throw Error(label+" published editorial node differs: "+name);
 }
 const separated=e.active!==e.draft;
 if(separated&&label!=="daily")throw Error("Unexpected unpublished edits");
 entries.push({label,id,original,published,draftCandidate,liveCandidate,separated});
 console.log(JSON.stringify({label,preflight:true,changed:liveResult.changed,preserveUnpublishedDraft:separated}));
}
for(const e of entries){const w=await get(e.id);if(w.versionId!==e.original.versionId||w.activeVersionId!==e.original.activeVersionId||!equal(graph(w),graph(e.original))||!equal(activeGraph(w),e.published))throw Error("Concurrent workflow edit");}
const touched=[];
try{
 for(const e of entries){
  touched.push(e);
  await put(e.id,e.liveCandidate);
  const w=await get(e.id);
  if(!w.versionId||w.activeVersionId!==e.original.activeVersionId||!equal(activeGraph(w),e.published)||!equal(graph(w),graph(e.liveCandidate))||!equal(w.settings,e.original.settings))throw Error(e.label+" stage verification failed");
  e.liveVersion=w.versionId;
 }
 for(const e of [...entries].reverse()){
  const w=await get(e.id);
  if(w.versionId!==e.liveVersion||w.activeVersionId!==e.original.activeVersionId||!equal(graph(w),graph(e.liveCandidate)))throw Error("Concurrent edit before publish");
  await publish(e.id,e.liveVersion);
  const live=await get(e.id);
  if(!live.active||live.activeVersionId!==e.liveVersion||!equal(activeGraph(live),graph(e.liveCandidate))||!equal(live.settings,e.original.settings))throw Error(e.label+" publish readback failed");
  console.log(JSON.stringify({label:e.label,published:true,versionId:e.liveVersion}));
 }
 for(const e of entries.filter(e=>e.separated)){
  const w=await get(e.id);
  if(w.versionId!==e.liveVersion||w.activeVersionId!==e.liveVersion)throw Error("Concurrent edit before preserving draft");
  await put(e.id,e.draftCandidate);
  const d=await get(e.id);
  if(!d.active||d.activeVersionId!==e.liveVersion||!equal(activeGraph(d),graph(e.liveCandidate))||!equal(graph(d),graph(e.draftCandidate))||!equal(d.settings,e.original.settings))throw Error(e.label+" pending draft preservation failed");
  console.log(JSON.stringify({label:e.label,unrelatedDraftEditsPreserved:true,activeVersionId:d.activeVersionId,draftVersionId:d.versionId}));
 }
}catch(err){
 console.error("Release failed; attempting guarded original-version restoration: "+String(err.message));
 for(const e of [...touched].reverse()){
  try{
   const w=await get(e.id);
   if(![e.original.activeVersionId,e.liveVersion].includes(w.activeVersionId)||![graph(e.original),graph(e.liveCandidate),graph(e.draftCandidate)].some(g=>equal(graph(w),g)))throw Error("Unrecognized concurrent state; refusing overwrite");
   if(w.activeVersionId!==e.original.activeVersionId)await publish(e.id,e.original.activeVersionId);
   const a=await get(e.id);
   if(!equal(activeGraph(a),e.published))throw Error("Original published graph not restored");
   if(!equal(graph(a),graph(e.original)))await put(e.id,e.original);
   const d=await get(e.id);
   if(d.activeVersionId!==e.original.activeVersionId||!equal(activeGraph(d),e.published)||!equal(graph(d),graph(e.original)))throw Error("Original draft restoration failed");
   console.log(JSON.stringify({label:e.label,restored:true}));
  }catch(e2){console.error(e.label+" restoration requires inspection: "+String(e2.message));}
 }
 throw Error("Release did not complete");
}
for(const [label,id] of [["quiz","nB10Ub0ZIxCe5gHI"],["countdown","lw6IvbrIW71nU1nO"],["publisher","UyXSFUjWdkjuqK1p"]]){
 const w=await get(id);if(!w.active||!w.activeVersionId)throw Error(label+" existing workflow not active");console.log(JSON.stringify({label,active:true,unchanged:true}));
}
