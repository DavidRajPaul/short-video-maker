import test from "node:test";
import assert from "node:assert/strict";
import {THEMES,SEED_TITLES,TOKEN,PROMPT_ANCHOR,patchPrompt,patchMap,patchAdapter} from "./morning-variety.mjs";

const AsyncFunction=(async()=>{}).constructor;
const run=(code,{items=[],sd})=>{const store=sd??{};const fn=new AsyncFunction("$input","$json","$getWorkflowStaticData",code);
  return fn({all:()=>items,first:()=>items[0],item:items[0]},items[0]?.json,()=>store).then(out=>({out,store}));};
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const restricted=/\b(porn|naked|nude|gore|swastika|rape|blood|weapon|gun|drunk|kiss|bikini|money)\b/i;

test("themes are complete, unique and avoid the six recurring families",()=>{
  assert.equal(THEMES.length,30);
  assert.equal(new Set(THEMES.map(t=>t.title)).size,30);
  for(const t of THEMES){
    assert.ok(t.title&&t.alt&&t.angle&&t.terms.length===3,t.title);
    for(const s of [t.title,t.alt,t.angle,...t.terms])assert.ok(!/["\\`$]/.test(s),s);
    for(const term of t.terms)assert.ok(!restricted.test(term),term);
    assert.ok(!/peace in uncertainty|courage for|patience before|gratitude for work|kindness to difficult|hope after/i.test(t.title));
  }
  assert.equal(THEMES[0].title,"Making Room at the Table");
});

const promptOriginal=`const p = "Write a morning prayer. Use 26 to 42 spoken words total. ${PROMPT_ANCHOR} Return JSON.";\nreturn [{json:{prompt:p,format:'morning_prayer'}}];`;

test("prompt patch injects today's theme and banned titles, and is stable within a day",async()=>{
  const code=patchPrompt(promptOriginal);
  assert.throws(()=>patchPrompt(code));
  assert.throws(()=>patchPrompt("no anchor here"));
  const sd={};
  const a=await run(code,{sd});
  const text=a.out[0].json.prompt;
  assert.ok(!text.includes(TOKEN));
  assert.ok(text.includes("Today's assigned theme: Making Room at the Table."));
  assert.ok(text.includes("Peace in Uncertainty"));
  assert.ok(!text.includes('"')&&!text.includes("\\"));
  const b=await run(code,{sd});
  assert.ok(b.out[0].json.prompt.includes("Making Room at the Table"));
  assert.equal(sd.graceVariety.cursor,1);
});

test("prompt patch moves to the next theme on a new day and skips recently used themes",async()=>{
  const sd={graceVariety:{cursor:1,recent:[{date:"2026-12-13",title:"x",theme:THEMES[1].title}],pending:{date:"2026-12-13",idx:0}}};
  const {out}=await run(patchPrompt(promptOriginal),{sd});
  assert.ok(out[0].json.prompt.includes("Today's assigned theme: "+THEMES[2].title+"."));
});

test("prompt patch leaves non-morning output untouched and survives a broken static store",async()=>{
  const other=patchPrompt(promptOriginal.replace("prompt:p","prompt:'evening'"));
  const {out}=await run(other,{});
  assert.equal(out[0].json.prompt,"evening");
  const fn=new AsyncFunction("$input","$json","$getWorkflowStaticData",patchPrompt(promptOriginal));
  const res=await fn({all:()=>[]},{},()=>{throw Error("boom")});
  assert.ok(!res[0].json.prompt.includes(TOKEN));
});

const mapOriginal=`return $input.all().map(i=>({json:{...i.json,coverTitle:i.json.short_title}}));`;

test("map patch replaces a repeated morning title and records history",async()=>{
  const sd={graceVariety:{cursor:1,recent:[],pending:{date:today,idx:0}}};
  const {out}=await run(patchMap(mapOriginal),{sd,items:[{json:{format:"morning_prayer",short_title:"PRAYER: Peace in Uncertainty"}}]});
  assert.equal(out[0].json.short_title,"PRAYER: Making Room at the Table");
  assert.equal(out[0].json.coverTitle,"PRAYER: Making Room at the Table");
  assert.deepEqual(sd.graceVariety.recent.at(-1),{date:today,title:"Making Room at the Table",theme:"Making Room at the Table"});
});

test("map patch keeps a fresh title, uses the alternate if the theme title is taken, and ignores evening",async()=>{
  const sd={graceVariety:{cursor:1,recent:[],pending:{date:today,idx:0}}};
  let r=await run(patchMap(mapOriginal),{sd,items:[{json:{format:"morning_prayer",short_title:"A Chair Pulled Out for You"}}]});
  assert.equal(r.out[0].json.short_title,"A Chair Pulled Out for You");
  const sd2={graceVariety:{cursor:1,recent:[{date:"2026-11-01",title:"Making Room at the Table",theme:"old"}],pending:{date:today,idx:0}}};
  r=await run(patchMap(mapOriginal),{sd:sd2,items:[{json:{format:"morning_prayer",short_title:"Morning Hope"}}]});
  assert.equal(r.out[0].json.short_title,THEMES[0].alt);
  r=await run(patchMap(mapOriginal),{sd:{},items:[{json:{format:"evening_verse",short_title:"Morning Hope"}}]});
  assert.equal(r.out[0].json.short_title,"Morning Hope");
});

const adapterOriginal=`return $input.all().map(i=>({json:{...i.json,renderPayload:{scenes:[{text:'a',searchTerms:['Christian prayer','sunrise','bible','cross']},{text:'b',searchTerms:['church']}],config:{coverSubtitle:i.json.format==='morning_prayer'?'Morning Prayer':'John 3:16'}}}}));`;

test("adapter patch puts theme footage first for morning only, max four terms",async()=>{
  const sd={graceVariety:{cursor:1,recent:[],pending:{date:today,idx:0}}};
  let {out}=await run(patchAdapter(adapterOriginal),{sd,items:[{json:{format:"morning_prayer"}}]});
  assert.deepEqual(out[0].json.renderPayload.scenes[0].searchTerms,["family dinner table","Christian prayer","sunrise","bible"]);
  assert.deepEqual(out[0].json.renderPayload.scenes[1].searchTerms,["friends sharing meal","church"]);
  ({out}=await run(patchAdapter(adapterOriginal),{sd,items:[{json:{format:"evening_verse"}}]}));
  assert.deepEqual(out[0].json.renderPayload.scenes[0].searchTerms,["Christian prayer","sunrise","bible","cross"]);
  ({out}=await run(patchAdapter(adapterOriginal),{sd:{graceVariety:{cursor:1,recent:[],pending:{date:"2026-01-01",idx:0}}},items:[{json:{format:"morning_prayer"}}]}));
  assert.equal(out[0].json.renderPayload.scenes[0].searchTerms[0],"Christian prayer");
});

test("original errors still propagate so existing failure handling is unchanged",async()=>{
  await assert.rejects(run(patchAdapter("throw new Error('orig')"),{}),/orig/);
});

test("seed titles cover the repeats found in the published log",()=>{
  for(const t of ["Peace in Uncertainty","Courage for Today","Morning Patience Prayer"])assert.ok(SEED_TITLES.includes(t));
});
