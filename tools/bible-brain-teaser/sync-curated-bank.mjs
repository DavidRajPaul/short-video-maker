
import fs from "node:fs/promises";
const API="https://meetdavidraj7.n8n-wsk.com/api/v1";
const TOKEN=process.env.N8N_API_KEY;
const ID="nB10Ub0ZIxCe5gHI";
if(!TOKEN)throw Error("Missing N8N_API_KEY");
const response=await fetch(API+"/workflows/"+ID,{headers:{"X-N8N-API-KEY":TOKEN},signal:AbortSignal.timeout(30000)});
if(!response.ok)throw Error("Read workflow HTTP "+response.status);
const live=await response.json();
if(!live.activeVersionId||live.settings?.timezone!=="Asia/Kolkata"||live.nodes.length!==29)
 throw Error("Unexpected active 4PM quiz state");
const fixture=JSON.parse(await fs.readFile(new URL("./n8n-bible-teaser-4pm-draft.json",import.meta.url),"utf8"));
const incoming=fixture.nodes.find(n=>n.name==="Choose Unused Verified Puzzle")?.parameters.jsCode;
const target=live.nodes.find(n=>n.name==="Choose Unused Verified Puzzle");
if(!incoming||!target?.parameters?.jsCode)throw Error("Missing quiz bank code");
function bank(s){
 const m=s.match(/const BANK=(\[[^\n]*\]);/);
 if(!m)throw Error("Bank syntax unexpected");
 return {m,items:JSON.parse(m[1])};
}
const newer=bank(incoming),older=bank(target.parameters.jsCode);
if(newer.items.length<70)throw Error("Expanded bank below two-month safety threshold");
if(older.items.length>newer.items.length)throw Error("Current bank larger than proposed; refusing overwrite");
for(let i=0;i<older.items.length;i++){
 if(older.items[i][0]!==newer.items[i][0])throw Error("Existing approved quiz bank item changed at "+i);
}
console.log(JSON.stringify({workflow:ID,existing:older.items.length,approved:newer.items.length,apply:process.env.APPLY_BANK==="true",originalThreeSlotsUntouched:true},null,2));
// Explicit opt-in only. Preserve live graph and all non-selector code; fail closed on drift.
const growth=process.env.APPLY_GROWTH==="true";
const growthPatches=[["const p=BANK.find(item=>!exists(item));","// Growth experiment: vary format and book while keeping the permanent history guard.\nconst recent=history.map((row,index)=>({row,index,time:Date.parse(row.created_at_utc??\"\")})).filter(x=>BANK.some(item=>item[0]===String(x.row.puzzle_id??\"\"))).sort((a,b)=>(Number.isFinite(b.time)?b.time:0)-(Number.isFinite(a.time)?a.time:0)||b.index-a.index).slice(0,3).map(x=>BANK.find(item=>item[0]===String(x.row.puzzle_id??\"\")));\nconst book=item=>String(item[8]).replace(/\\s+\\d.*$/,\"\").trim();\nconst last=recent[0];\nconst score=item=>(last&&item[1]===last[1]?4:0)+(recent.slice(0,2).some(r=>book(r)===book(item))?6:0);\nconst p=BANK.filter(item=>!exists(item)).sort((a,b)=>score(a)-score(b))[0];"],["const labels=options.map((s,i)=>String.fromCharCode(65+i)+\". \"+s);","const hook=({\"trick\":\"A little Bible trick question!\",\"who-am-i\":\"Can you name this Bible character?\",\"numbers\":\"Can you guess the answer?\",\"place\":\"Do you know this Bible place?\",\"this-or-that\":\"Which answer is correct?\"})[format]??\"Can you solve this Bible quiz?\";\nconst labels=options.map((s,i)=>String.fromCharCode(65+i)+\". \"+s);"],["{text:\"A little Bible trick question!\",searchTerms:","{text:hook,searchTerms:"],["hook:\"A little Bible trick question!\",cta:","hook,cta:"]];
let nextCode=target.parameters.jsCode.replace(older.m[0],"const BANK="+JSON.stringify(newer.items)+";");
if(growth){
 for(const [before,after] of growthPatches){
  if(nextCode.includes(after)&&!nextCode.includes(before))continue;
  if(nextCode.split(before).length!==2)throw Error("Live selector differs; refusing growth update");
  nextCode=nextCode.replace(before,after);
 }
 // Exercise the candidate code without calling any render or platform API.
 const sample=new Function("$input",nextCode)({all:()=>[]})[0]?.json;
 if(!sample?.puzzleId||sample.renderRequest?.config?.voice!=="am_michael")throw Error("Selector contract failed");
}
if(nextCode===target.parameters.jsCode){console.log("NO CHANGE REQUIRED");process.exit(0);}
if(process.env.APPLY_BANK!=="true"&&!growth)process.exit(0);
target.parameters.jsCode=nextCode;
const put=await fetch(API+"/workflows/"+ID+"?publishIfActive=false",{method:"PUT",headers:{"X-N8N-API-KEY":TOKEN,"Content-Type":"application/json"},body:JSON.stringify({name:live.name,nodes:live.nodes,connections:live.connections,settings:live.settings}),signal:AbortSignal.timeout(30000)});
if(!put.ok)throw Error("Bank sync PUT HTTP "+put.status+" "+(await put.text()).slice(0,200));
const pub=await fetch(API+"/workflows/"+ID+"/publish",{method:"POST",headers:{"X-N8N-API-KEY":TOKEN},signal:AbortSignal.timeout(30000)});
if(!pub.ok)throw Error("Bank publishing HTTP "+pub.status+" "+(await pub.text()).slice(0,180));
const check=await fetch(API+"/workflows/"+ID,{headers:{"X-N8N-API-KEY":TOKEN},signal:AbortSignal.timeout(30000)});
if(!check.ok)throw Error("Readback failed");
const updated=await check.json();
const readbackCode=updated.nodes.find(n=>n.name==="Choose Unused Verified Puzzle").parameters.jsCode;
const actual=bank(readbackCode).items.length;
if(readbackCode!==nextCode)throw Error("Selector code readback mismatch");
if(!updated.activeVersionId||updated.nodes.length!==29||actual!==newer.items.length)throw Error("Bank sync verification failed");
console.log("ACTIVE QUIZ BANK SYNCED",JSON.stringify({approved:actual,workflowId:ID,scheduled:true,originalThreeSlotsUnchanged:true}));
