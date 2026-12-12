import test from "node:test";
import assert from "node:assert/strict";
import * as v2 from "./morning-variety.mjs";
import * as v1 from "./morning-variety-v1.mjs";
const {THEMES,SEED_TITLES,TOKEN,PROMPT_ANCHOR,patchPrompt,patchMap,patchAdapter,unwrapV1}=v2;

const AsyncFunction=(async()=>{}).constructor;
const run=(code,{items=[],sd,broken=false}={})=>{const store=sd??{};const fn=new AsyncFunction("$input","$json","$getWorkflowStaticData",code);
  return fn({all:()=>items,first:()=>items[0],item:items[0]},items[0]?.json,()=>{if(broken)throw Error("no static data");return store;}).then(out=>({out,store}));};
const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const themeFor=date=>{const [y,m,d]=date.split("-").map(Number);const n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,13))/864e5);const t=THEMES[((n%30)+30)%30];const s=m===12||(m===1&&d<=6)||(m===11&&d>=29);return t.season&&!s?t.off:t;};
const T=themeFor(today);
const restricted=/\b(porn|naked|nude|gore|swastika|rape|blood|weapon|gun|drunk|kiss|bikini|money)\b/i;

test("themes: 30 unique, safe, seasonal ones have year-round versions, December order as approved",()=>{
  assert.equal(THEMES.length,30);
  assert.equal(new Set(THEMES.map(t=>t.title)).size,30);
  for(const t of THEMES)for(const v of [t,t.off].filter(Boolean)){
    assert.ok(v.title&&v.alt&&v.angle&&v.terms.length===3,v.title);
    for(const s of [v.title,v.alt,v.angle,...v.terms])assert.ok(!/["\\`$]/.test(s),s);
    for(const term of v.terms)assert.ok(!restricted.test(term),term);
  }
  const dec=["Making Room at the Table","Behind Before Monday Begins","When Prayer Feels Dry","Scrolling Into Comparison","Waiting Isn't Wasted","The Word I Said Too Fast","Rest Without Guilt","Joy That Isn't Pretending"];
  dec.forEach((title,i)=>assert.equal(themeFor(`2026-12-${13+i}`).title,title));
  assert.equal(themeFor("2026-12-23").title,"Grief at Christmas");
  assert.equal(themeFor("2027-01-22").title,"Missing Someone Today");
  assert.equal(themeFor("2027-01-12").title,"Making Room at the Table");
  assert.equal(themeFor("2027-01-13").title,"Behind Before Monday Begins");
});

const promptOriginal=`const p = "Write a morning prayer. Use 26 to 42 spoken words total. ${PROMPT_ANCHOR} Return JSON.";\nreturn [{json:{prompt:p,format:'morning_prayer'}}];`;

test("prompt: date theme, banned titles, same on retry, works without static data",async()=>{
  const code=patchPrompt(promptOriginal);
  assert.throws(()=>patchPrompt(code));
  assert.throws(()=>patchPrompt("no anchor here"));
  const sd={};
  const a=await run(code,{sd}),b=await run(code,{sd});
  const text=a.out[0].json.prompt;
  assert.ok(!text.includes(TOKEN));
  assert.ok(text.includes("Today's assigned theme: "+T.title+"."));
  assert.ok(text.includes("Peace in Uncertainty"));
  assert.ok(!text.includes('"')&&!text.includes("\\"));
  assert.equal(b.out[0].json.prompt,text);
  assert.equal(sd.graceVariety.diag[today].prompt,true);
  const c=await run(code,{broken:true});
  assert.ok(c.out[0].json.prompt.includes("Today's assigned theme: "+T.title+"."));
});

test("prompt: non-morning output untouched",async()=>{
  const {out}=await run(patchPrompt(promptOriginal.replace("prompt:p","prompt:'evening'")));
  assert.equal(out[0].json.prompt,"evening");
});

const mapOriginal=`return $input.all().map(i=>({json:{...i.json,coverTitle:i.json.short_title}}));`;
const morning=(t,extra={})=>[{json:{format:"morning_prayer",short_title:t,...extra}}];

test("map: repeated title replaced in title fields only, history kept",async()=>{
  const sd={};
  const {out}=await run(patchMap(mapOriginal),{sd,items:morning("PRAYER: Peace in Uncertainty",{hook:"PRAYER: Peace in Uncertainty"})});
  assert.equal(out[0].json.short_title,"PRAYER: "+T.title);
  assert.equal(out[0].json.coverTitle,"PRAYER: "+T.title);
  assert.equal(out[0].json.hook,"PRAYER: Peace in Uncertainty");
  assert.deepEqual(sd.graceVariety.recent.at(-1),{date:today,title:T.title,theme:T.title});
  assert.equal(sd.graceVariety.diag[today].titleChanged,true);
});

test("map: same-day retry keeps its own fresh title",async()=>{
  const sd={};
  await run(patchMap(mapOriginal),{sd,items:morning("A Chair Pulled Out for You")});
  const {out}=await run(patchMap(mapOriginal),{sd,items:morning("A Chair Pulled Out for You")});
  assert.equal(out[0].json.short_title,"A Chair Pulled Out for You");
  assert.equal(sd.graceVariety.recent.filter(r=>r.date===today).length,1);
});

test("map: blank title is filled",async()=>{
  const {out}=await run(patchMap(mapOriginal),{items:morning("")});
  assert.equal(out[0].json.short_title,T.title);
});

test("map: alternate when theme title used recently; older one when both used; titles older than 45 days are allowed",async()=>{
  const d=k=>new Date(Date.parse(today)-k*864e5).toISOString().slice(0,10);
  let r=await run(patchMap(mapOriginal),{sd:{graceVariety:{recent:[{date:d(30),title:T.title}]}},items:morning("Morning Hope")});
  assert.equal(r.out[0].json.short_title,T.alt);
  r=await run(patchMap(mapOriginal),{sd:{graceVariety:{recent:[{date:d(40),title:T.alt},{date:d(10),title:T.title}]}},items:morning("Morning Hope")});
  assert.equal(r.out[0].json.short_title,T.alt);
  r=await run(patchMap(mapOriginal),{sd:{graceVariety:{recent:[{date:d(60),title:"A Chair Pulled Out for You"}]}},items:morning("A Chair Pulled Out for You")});
  assert.equal(r.out[0].json.short_title,"A Chair Pulled Out for You");
  r=await run(patchMap(mapOriginal),{items:[{json:{format:"evening_verse",short_title:"Morning Hope"}}]});
  assert.equal(r.out[0].json.short_title,"Morning Hope");
});

const adapterOriginal=`return $input.all().map(i=>({json:{...i.json,renderPayload:{scenes:[{text:'a',searchTerms:['Christian prayer','sunrise','bible','cross']},{text:'b',searchTerms:['church']}],config:{coverTitle:String(i.json.short_title||'x'),coverSubtitle:i.json.format==='morning_prayer'?'Morning Prayer':'John 3:16'}}}}));`;

test("adapter: theme footage first, three terms, morning only, no static data needed; thumbnail text follows the title",async()=>{
  let {out}=await run(patchAdapter(adapterOriginal),{broken:true,items:morning("Fresh Title")});
  assert.deepEqual(out[0].json.renderPayload.scenes[0].searchTerms,[T.terms[0],"Christian prayer","sunrise"]);
  assert.deepEqual(out[0].json.renderPayload.scenes[1].searchTerms,[T.terms[1],"church"]);
  assert.equal(out[0].json.renderPayload.config.coverTitle,"Fresh Title");
  ({out}=await run(patchAdapter(adapterOriginal),{items:[{json:{format:"evening_verse"}}]}));
  assert.deepEqual(out[0].json.renderPayload.scenes[0].searchTerms,["Christian prayer","sunrise","bible","cross"]);
});

test("map then adapter: a replaced title reaches the thumbnail",async()=>{
  const m=await run(patchMap(mapOriginal),{items:morning("PRAYER: Peace in Uncertainty")});
  const a=await run(patchAdapter(adapterOriginal),{items:m.out});
  assert.equal(a.out[0].json.renderPayload.config.coverTitle,"PRAYER: "+T.title);
});

test("original errors still propagate",async()=>{
  await assert.rejects(run(patchAdapter("throw new Error('orig')")),/orig/);
});

test("v1 nodes unwrap exactly to their original code",()=>{
  const adapter=`return $input.all();`;
  assert.equal(unwrapV1(v1.patchPrompt(promptOriginal),v1.patchPrompt,true),promptOriginal);
  assert.equal(unwrapV1(v1.patchMap(mapOriginal),v1.patchMap,false),mapOriginal);
  assert.equal(unwrapV1(v1.patchAdapter(adapter),v1.patchAdapter,false),adapter);
  assert.throws(()=>unwrapV1(promptOriginal,v1.patchPrompt,true));
});

test("seed titles cover the published repeats",()=>{
  for(const t of ["Peace in Uncertainty","Courage for Today","Morning Patience Prayer"])assert.ok(SEED_TITLES.includes(t));
});

const parseOriginal=`return [{json:{short_title:"PRAYER: Peace in Uncertainty",script:"PRAYER: Peace in Uncertainty",youtube_title:"PRAYER: Peace in Uncertainty"}}];`;
const runParse=(code,{sd={},fmt})=>new AsyncFunction("$input","$json","$getWorkflowStaticData","$",code)({all:()=>[]},{},()=>sd,name=>{if(name!=="Init Config"||!fmt)throw Error("node not run");return {first:()=>({json:{format:fmt}})};});

test("parse: fixes the title at the source using the format from Init Config; later map step keeps it",async()=>{
  const {patchParse}=v2;
  const sd={};
  const out=await runParse(patchParse(parseOriginal),{sd,fmt:"morning_prayer"});
  assert.equal(out[0].json.short_title,"PRAYER: "+T.title);
  assert.equal(out[0].json.youtube_title,"PRAYER: "+T.title);
  assert.equal(out[0].json.script,"PRAYER: Peace in Uncertainty");
  const m=await run(patchMap(mapOriginal),{sd,items:[{json:{format:"morning_prayer",short_title:out[0].json.short_title}}]});
  assert.equal(m.out[0].json.short_title,"PRAYER: "+T.title);
  assert.equal(sd.graceVariety.recent.filter(r=>r.date===today).length,1);
  assert.equal(sd.graceVariety.diag[today].titleChanged,true);
});

test("parse: leaves evening, unknown format and items without short_title alone",async()=>{
  const {patchParse}=v2;
  let out=await runParse(patchParse(parseOriginal),{fmt:"evening_verse"});
  assert.equal(out[0].json.short_title,"PRAYER: Peace in Uncertainty");
  out=await runParse(patchParse(parseOriginal),{});
  assert.equal(out[0].json.short_title,"PRAYER: Peace in Uncertainty");
  out=await runParse(patchParse(`return [{json:{title:"Peace in Uncertainty"}}];`),{fmt:"morning_prayer"});
  assert.deepEqual(out[0].json,{title:"Peace in Uncertainty"});
});
