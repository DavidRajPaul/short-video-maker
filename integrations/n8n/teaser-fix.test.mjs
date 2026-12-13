import assert from "node:assert/strict";
import {OLD_CHECK,NEW_CHECK,patchPublisher,patchQuiz,captionOf,PUB_NODE} from "./teaser-fix.mjs";
const evalCheck=(check,description)=>Function("description","return "+check)(description);
const P=(q,opts,l,a,ref)=>["id","fmt","c","f",q,opts,l,a,ref];
const cases=[
 P("Who hid Israelite spies on a roof?",["Deborah","Ruth","Rahab"],"C","Rahab hid the spies under flax on her roof.","Joshua 2:6"),
 P("How many times did Israel circle Jericho on the seventh day?",["Seven","Six","Three"],"A","They marched around Jericho seven times on day seven.","Joshua 6:15"),
 P("Who told Naomi, 'Your people will be my people'?",["Ruth","Hannah","Rachel"],"A","Ruth pledged to remain with Naomi.","Ruth 1:16"),
 P("Who became queen of Persia?",["Ruth","Deborah","Esther"],"C","Esther became queen.","Esther 2:17"),
 P("Who was thrown into the lions' den?",["Ezekiel","Daniel","Isaiah"],"B","Daniel.","Daniel 6:16"),
 P("Which prophet saw dry bones live?",["Amos","Hosea","Ezekiel"],"C","Ezekiel.","Ezekiel 37:1–4"),
 P("How many plagues?",["Seven","Ten","Twelve"],"B","Ten.","Exodus 7–12"),
 P("Which child did Hannah pray for?",["Samuel","Eli","Saul"],"A","Samuel.","1 Samuel 1:20, 27–28"),
 P("Who wrote love poetry?",["A","B","C"],"A","x","Song of Solomon 2:1")
];
// Old check reproduces the three December misses; new check passes every case.
assert.equal(evalCheck(OLD_CHECK,captionOf(cases[0])),true);
assert.equal(evalCheck(OLD_CHECK,captionOf(cases[1])),true);
assert.equal(evalCheck(OLD_CHECK,captionOf(cases[2])),true);
for(const c of cases)assert.equal(evalCheck(NEW_CHECK,captionOf(c)),false,c[8]);
// Still refuses a description with no Scripture reference.
assert.equal(evalCheck(NEW_CHECK,"Who built the ark? ANSWER: A. Noah"),true);
assert.equal(evalCheck(NEW_CHECK,"Jesus loves Mark and John. ANSWER: A"),true);
// Every entry of the live bank passes, when the bank file is given.
import fs from "node:fs";
const bankFile=process.env.BANK_FILE;
if(bankFile&&fs.existsSync(bankFile)){const s=fs.readFileSync(bankFile,"utf8");const bank=JSON.parse(s.slice(s.indexOf("["),s.lastIndexOf(";")));for(const p of bank)assert.equal(evalCheck(NEW_CHECK,captionOf(p)),false,p[0]);console.log("bank entries checked:",bank.length);}
// Patching: exactly one node changes, other text untouched.
const code="const x=1;\nif(data.contentType===\"bible_quiz\" && (!/ANSWER:/i.test(description)||"+OLD_CHECK+"))throw new Error(\"Bible quiz description missing verified answer or reference\");\nreturn 1;";
const g={nodes:[{name:PUB_NODE,type:"n8n-nodes-base.code",parameters:{jsCode:code}},{name:"Other",type:"n8n-nodes-base.code",parameters:{jsCode:"a"}}],connections:{}};
const p=patchPublisher(g);
assert.equal(p.nodes[1].parameters.jsCode,"a");
assert.ok(p.nodes[0].parameters.jsCode.includes(NEW_CHECK)&&!p.nodes[0].parameters.jsCode.includes(OLD_CHECK));
assert.equal(p.nodes[0].parameters.jsCode.replace(NEW_CHECK,OLD_CHECK),code);
assert.throws(()=>patchPublisher(p),/already patched/);
const q={nodes:[{name:"Read Bible Puzzle History",type:"n8n-nodes-base.googleSheets",parameters:{}},{name:"Create PRIVATE Quiz Video — Railway",type:"n8n-nodes-base.httpRequest",parameters:{}},{name:"Reserve Puzzle in History",type:"n8n-nodes-base.googleSheets",parameters:{}}],connections:{}};
const pq=patchQuiz(q);
assert.deepEqual(pq.nodes.map(n=>n.retryOnFail??false),[true,true,false]);
console.log("teaser-fix tests passed");
