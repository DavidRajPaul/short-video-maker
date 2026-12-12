import assert from "node:assert/strict";
import {patchDaily,patchEvening,patchPrompt,patchParse,MORNING_RULES,FOOTER,TITLE_SUFFIX} from "./growth-pack.mjs";
const AF=(async()=>{}).constructor;
const mk=src=>new AF("$input","$json","$","$getWorkflowStaticData",src);
// Prompt wrapper
const pr=mk(patchPrompt("return [{json:{gemini_prompt:'Write JSON.', format:'morning_prayer'}}];",MORNING_RULES));
const out=await pr({}, {}, ()=>({first:()=>({json:{format:'morning_prayer'}})}));
assert.ok(out[0].json.gemini_prompt.startsWith("Write JSON.\n\nWRITING RULES"));
// Parse wrapper: morning, evening, fatal, wrapper never throws
const parse=src=>mk(patchParse(src));
const $m=()=>({first:()=>({json:{format:'morning_prayer'}})});
const r=await parse("return [{json:{title:'When Prayer Feels Dry',description:'You feel dry.',hashtags:['prayer','jesus','catholic','faith','hope','grace','x']}}];")({}, {}, $m);
const d=r[0].json.description;
assert.ok(d.endsWith(FOOTER));assert.equal(r[0].json.hashtags.length,5);
console.log(d.split("\n")[0]);
const e=await parse("return [{json:{format:'evening_verse',description:'Verse.',hashtags:['a']}}];")({}, {}, ()=>{throw Error("no")});
assert.ok(!e[0].json.description.includes("Morning Prayer"));assert.ok(e[0].json.description.endsWith(FOOTER));
const f=await parse("return [{json:{fatal:true,description:'x'}}];")({}, {}, $m);assert.equal(f[0].json.description,'x');
const odd=await parse("return {json:null};")({}, {}, $m);assert.deepEqual(odd,{json:null});
// Graph patch
const g={nodes:[{name:"Build Gemini Prompt",parameters:{jsCode:"return [];"}},{name:"Parse Script",parameters:{jsCode:"return [];"}},{name:"Prepare YouTube Data",parameters:{assignments:{assignments:[{name:"title",value:"={{ $json.title }}"}]}}}],connections:{}};
const p=patchDaily(g);assert.ok(p.nodes[2].parameters.assignments.assignments[0].value.endsWith(TITLE_SUFFIX));assert.throws(()=>patchDaily(p));
patchEvening({nodes:[{name:"Build Gemini Prompt",parameters:{jsCode:"return [];"}}]});
// Suffix expression body works with luxon
let DateTime;try{({DateTime}=await import("luxon"));}catch{try{({DateTime}=await import("/home/claude/lx/node_modules/luxon/src/luxon.js"));}catch{}}
if(DateTime){
const body=TITLE_SUFFIX.slice(2,-2);
const fn=new Function("$","$now","DateTime","return "+body);
console.log(JSON.stringify(fn(()=>({first:()=>({json:{format:'morning_prayer'}})}),DateTime.fromISO("2026-12-13T07:02:00",{zone:"Asia/Kolkata"}),DateTime)));
assert.equal(fn(()=>({first:()=>({json:{format:'evening_verse'}})}),DateTime.now(),DateTime),"");}
console.log("ok");
