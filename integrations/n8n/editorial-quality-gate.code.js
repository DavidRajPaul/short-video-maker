// n8n Code node draft; input from independent history and trusted Scripture lookup.
// Run once for all items. Does not write history, call external services or publish.
const clean=v=>String(v??"").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const words=v=>new Set(clean(v).split(" ").filter(Boolean));
const similarity=(a,b)=>{const x=words(a),y=words(b);const u=new Set([...x,...y]);return u.size?[...x].filter(v=>y.has(v)).length/u.size:0;};
const tags={morning_prayer:["MorningPrayer","ChristianEncouragement"],evening_verse:["BibleExplained","BibleStudy"],bible_facts:["BibleFacts","BibleStories"],bible_quiz:["BibleQuiz","BibleTrivia"]};
return $input.all().map(({json:j})=>{
 const errors=[];
 const c=j.candidate??{};
 if(!Object.hasOwn(tags,c.format)) errors.push("invalid format");
 if(j.historyLoaded!==true||!Array.isArray(j.history)) errors.push("history unavailable");
 for(const key of ["topicId","title","script","coverTitle"])if(typeof c[key]!=="string"||!c[key].trim())errors.push("missing "+key);
 if(c.format==="evening_verse"){
   const source=j.trustedVerse;
   if(!source||source.translation!=="KJV"||clean(c.verseReference)!==clean(source.reference)||c.verseText!==source.text)errors.push("exact KJV verse/reference mismatch");
   if(!c.hook||!c.explanation||!c.takeaway)errors.push("missing question, explanation or takeaway");
   if(j.independentReview?.approved!==true||j.independentReview?.script!==c.script)errors.push("independent contextual review required");
   if(c.verseText&&!String(c.script??"").includes(c.verseText))errors.push("quoted verse missing from narration");
 }
 if(["bible_quiz","bible_facts"].includes(c.format)&&(!c.factId||j.independentReview?.approved!==true||j.independentReview?.script!==c.script))errors.push("unverified fact");
 if(c.format==="morning_prayer"&&!/\bamen[.!]?$/i.test(String(c.script??"").trim()))errors.push("prayer must end with Amen");
 if(c.format!=="bible_quiz"&&!c.coverImageHash)errors.push("missing cover image fingerprint");
 if(!Number.isFinite(Date.parse(j.now)))errors.push("missing trusted current timestamp");
 const now=Date.parse(j.now),days=60*86400000;
 for(const h of Array.isArray(j.history)?j.history:[]){
   if(h.slotId&&h.slotId===j.slotId){errors.push("existing slot reservation: retry same asset instead");continue;}
   if(c.factId&&h.factId===c.factId)errors.push("fact already used");
   if(clean(c.title)&&clean(c.title)===clean(h.title))errors.push("title already used");
   if(clean(c.coverTitle)&&c.format!=="bible_quiz"&&clean(c.coverTitle)===clean(h.coverTitle))errors.push("cover headline already used");
   if(c.coverImageHash&&h.coverImageHash===c.coverImageHash)errors.push("cover image already used");
   if(c.script&&h.script&&(clean(c.script)===clean(h.script)||similarity(c.script,h.script)>=.78))errors.push("script too similar");
   if(c.topicId&&h.topicId===c.topicId&&(!Number.isFinite(Date.parse(h.publishedAt))||now-Date.parse(h.publishedAt)<days))errors.push("topic cooldown");
 }
 const base=tags[c.format]??[];
 const specific=String(c.topicHashtag??"").replace(/^#/,"");
 const selected=[...new Set([...base,...(/^[A-Za-z0-9]{2,35}$/.test(specific)?[specific]:[])])].map(x=>"#"+x);
 const desc=String(c.description??"").trim();
 if(!desc||/#\w+/.test(desc))errors.push("description must be present without embedded hashtags");
 const append=(list)=>desc+"\n\n"+list.join(" ");
 const result={...j,qualityGate:{ok:errors.length===0,reasons:[...new Set(errors)],publishAllowed:false,requiresPreview:true},metadata:{youtube:{title:String(c.title??"").slice(0,100),description:append(selected.slice(0,3))},instagram:{caption:append([...selected,"#GraceInAMinute"].slice(0,5))},facebook:{caption:append(selected.slice(0,3))}}};
 return {json:result};
});
