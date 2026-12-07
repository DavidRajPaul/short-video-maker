// Dry-run only. Never updates or publishes n8n. The current graph is the source of truth.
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
for(const [label,id] of Object.entries(ids)){const w=await get(id);if(!w.active||!w.activeVersionId)throw Error(label+" is not active");console.log(JSON.stringify(prepare(w,label)));}
