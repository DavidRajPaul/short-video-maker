// Read-only: print code of selected Code nodes and the Dec 10 description that failed validation (no writes).
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const red=s=>String(s??"").replace(/\S+@\S+\.\S+/g,"<email>").replace(/(api[_-]?key|secret|token|private[_-]?key|password)(["'\s:=]+)[^"'\s,}]+/gi,"$1$2<redacted>").replace(/[A-Za-z0-9_\-]{32,}/g,"<long>");
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("HTTP "+r.status);return r.json();}
const show=(wf,names)=>{const g=wf.activeVersion?.nodes?wf.activeVersion:wf;for(const n of g.nodes)if(names.includes(n.name)){console.log("=== NODE "+n.name+" ("+n.type+")");console.log(red(n.parameters?.jsCode??JSON.stringify(n.parameters)));}};
const quiz=await get("workflows/nB10Ub0ZIxCe5gHI");
show(quiz,["Choose Unused Verified Puzzle","Store PRIVATE Render ID","Quiz Abort Failed or Excessive Render","Quiz Verify Permanent MP4 URL","QUIZ NO PUBLISHING - Manual Platform QA Gate","Build Shared Publisher Input - VALIDATION ONLY","Verify Shared Publisher Handshake","Prepare youtube Public Quiz Input","Record youtube Delivery Result"]);
const g=quiz.activeVersion;for(const n of g.nodes)if(["Create PRIVATE Quiz Video — Railway","Quiz Check Railway Status","Reserve Puzzle in History","Read Bible Puzzle History"].includes(n.name)){const p=structuredClone(n.parameters);if(p.jsonBody)p.jsonBody=red(p.jsonBody).slice(0,3000);console.log("=== PARAMS "+n.name,red(JSON.stringify(p)).slice(0,3500));}
const pub=await get("workflows/UyXSFUjWdkjuqK1p");
show(pub,["Normalize Publishing Input"]);
const d=await get("executions/2448?includeData=true");
const run=d.data.resultData.runData;
for(const name of ["Choose Unused Verified Puzzle","Build Shared Publisher Input - VALIDATION ONLY"]){const it=run[name]?.[0]?.data?.main?.[0]?.[0]?.json;console.log("=== DEC10 OUTPUT "+name);console.log(red(JSON.stringify(it,null,1)).slice(0,4000));}
