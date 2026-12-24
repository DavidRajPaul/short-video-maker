import assert from "node:assert/strict";
import test from "node:test";
import {BANK,THEMES,SEED,themeFor,themeMatch,norm,prayerLike,safeText,near,choose,applyParsed,applyMapped,applyNarration,verifyFinal,wrap,validateCandidate} from "./morning-quality.mjs";
const AsyncFunction=(async()=>{}).constructor;
test("60 distinct original prayer options and matching theme order",()=>{
 assert.equal(THEMES.length,30);assert.equal(BANK.length,30);
 const hooks=new Set(),body=new Set();
 for(let i=0;i<30;i++)for(let v=0;v<2;v++){const [h,p]=BANK[i][3+v];assert.ok(safeText(h)&&safeText(p)&&prayerLike(p),i+" "+v);assert.ok(!hooks.has(norm(h)),h);assert.ok(!body.has(norm(p)),p);hooks.add(norm(h));body.add(norm(p));assert.ok((h+" "+p).split(/\s+/).length<=55);assert.ok(themeMatch(i,h),i+" hook: "+h);assert.ok(themeMatch(i,p),i+" prayer: "+p);}
});
test("reject both actual historical mismatches and same opening",()=>{
 const d=SEED.find(r=>r.date==="2026-12-24");assert.ok(d);
 assert.ok(near(d.hook,SEED.find(r=>r.date==="2026-12-18").hook));
 assert.equal(validateCandidate(11,d.hook,"Lord Jesus, quiet my racing thoughts and grant me your deep peace amid the unknowns ahead. Amen.",SEED),false);
 assert.equal(validateCandidate(9,"Is your aging parent asking for care?","Father, help me find strength for today and meet each moment with quiet trust. Amen.",SEED),false);
 assert.equal(validateCandidate(9,"Overwhelmed by what is waiting on your to-do list today?","Lord, grant me the steadfast courage to handle today's tasks without fear, trusting your grace for every single step. Amen.",SEED),false);
 assert.equal(validateCandidate(10,"Ever feel like your endless daily tasks just do not matter?","Lord, thank you for the gift of ordinary work. Help me do every simple task today with patience, love, and a joyful heart. Amen.",SEED),false);
});
test("60-day rotation, no repeated opening and both variants; retry same day is deterministic",()=>{
 const sd={graceMorningQuality:{recent:[]}};const seen=new Set();
 for(let n=0;n<60;n++){const date=new Date(Date.UTC(2027,0,12+n)).toISOString().slice(0,10);const rec=choose(date,{hook:"Generic content",final_motivation:"Lord, help me. Amen."},sd);assert.equal(rec.index,themeFor(date).i);assert.ok(!seen.has(norm(rec.hook)),rec.hook);seen.add(norm(rec.hook));assert.deepEqual(rec,choose(date,{},sd));}
 assert.equal(seen.size,60);
});
test("Christmas gratitude fallback stays on-topic and title, script, metadata and narration agree",()=>{
 const date="2026-12-25",rec=choose(date,{hook:"generic",final_motivation:"Lord, help me. Amen."},null);assert.equal(rec.index,12);assert.ok(rec.hook.includes("Christmas"));
 const parsed=applyParsed({format:"morning_prayer",fatal:true},rec);assert.equal(parsed.fatal,undefined);assert.equal(parsed.hook,rec.hook);assert.equal(parsed.final_motivation,rec.prayer);assert.equal(parsed.payoff_reveal,rec.prayer);
 const mapped=applyMapped({...parsed,videoRequest:{config:{speechSpeed:.85}},renderConfig:{voice:"af_heart"}});assert.equal(mapped.videoRequest.scenes.map(s=>s.text).join(" "),rec.text);assert.equal(mapped.prayerText,rec.text);
 const narrated=applyNarration({...mapped,renderPayload:{config:{voice:"af_heart",musicVolume:"low"},scenes:[{text:"old text"}]}});assert.equal(narrated.renderPayload.config.voice,"af_heart");assert.equal(narrated.renderPayload.config.musicVolume,"low");assert.equal(narrated.renderPayload.scenes[0].narration.segments[0].delivery,"reflective");assert.equal(narrated.renderPayload.scenes[0].narration.segments[1].delivery,"reverent");assert.equal(narrated.renderPayload.config.speechSpeed,.88);assert.doesNotThrow(()=>verifyFinal({...narrated,videoRequest:narrated.renderPayload}));
 assert.throws(()=>verifyFinal({...narrated,videoRequest:{...narrated.renderPayload,scenes:[{text:"wrong"}]}}),/differs/);
});
test("all wrappers compile and evening branches are completely unchanged",async()=>{for(const stage of ["prompt","parse","map","adapter","validate"]){const j={format:"evening_verse",hook:"What did Jesus say?",verse_text:"Jesus wept.",other:{raw:1}};const execute=new AsyncFunction("$input","$json","$","$getWorkflowStaticData",wrap("return $input.all();",stage));assert.deepEqual(await execute({all:()=>[{json:j}]},j,()=>{},()=>({})),[{json:j}]);}});
