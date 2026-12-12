import assert from "node:assert/strict";
import {patchDaily,buildAlerts,ALERT_CODE,WATCH_CODE,RETRY_CODE,RETRY_NODE} from "./growth-retry.mjs";
const AF=(async()=>{}).constructor;
for(const c of [ALERT_CODE,WATCH_CODE,RETRY_CODE])new AF("$json","$now","$getWorkflowStaticData","$input","DateTime","$runIndex","$",c);
const n=(name,type="n8n-nodes-base.code",y=0)=>({name,type,typeVersion:2,position:[0,y],parameters:{}});
const g={nodes:[n("Fatal 3?","n8n-nodes-base.if"),n("Append Run Log Failure","n8n-nodes-base.googleSheets",100),n("Build Gemini Prompt"),n("Use Evening Verse Fallback?","n8n-nodes-base.if"),n("Generate Validated Evening Script","n8n-nodes-base.executeWorkflow"),n("Run Christmas Video Instead of Quote","n8n-nodes-base.executeWorkflow"),n("Build Movie Payload")],
connections:{"Fatal 3?":{main:[[{node:"Append Run Log Failure",type:"main",index:0}],[{node:"Build Movie Payload",type:"main",index:0}]]}}};
const p=patchDaily(g);
assert.equal(p.nodes.length,8);assert.equal(p.connections["Fatal 3?"].main[0].length,2);
assert.equal(p.connections[RETRY_NODE].main[0][0].node,"Use Evening Verse Fallback?");
assert.equal(g.nodes.length,7);assert.throws(()=>patchDaily(p));
// Run the retry code: first run returns prompt, second throws.
const run=new AF("$runIndex","$",RETRY_CODE);
assert.deepEqual(await run(0,()=>({all:()=>[{json:{gemini_prompt:"x"}}]})),[{json:{gemini_prompt:"x"}}]);
await assert.rejects(()=>run(1,()=>({all:()=>[]})),/failed twice/);
const a=buildAlerts({type:"n8n-nodes-base.gmail",typeVersion:2.1,credentials:{gmailOAuth2:{id:"1",name:"x"}},parameters:{sendTo:"someone@example.com"}});
assert.equal(a.nodes.length,7);assert.equal(new Set(a.nodes.map(n=>n.id)).size,7);
assert.throws(()=>buildAlerts({type:"n8n-nodes-base.gmail",credentials:{a:1},parameters:{sendTo:"={{$json.to}}"}}));
console.log("ok");
