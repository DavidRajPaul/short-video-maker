// Read-only: print the live quiz bank (unused items first) so each question can get a matched picture. No writes.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/",key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const QUIZ="nB10Ub0ZIxCe5gHI";
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("GET HTTP "+r.status);return r.json();}
const w=await get("workflows/"+QUIZ);
const g=w.activeVersion?.nodes?w.activeVersion:w;
console.log(JSON.stringify({versionId:w.versionId,activeVersionId:w.activeVersionId,updatedAt:w.updatedAt}));
const code=g.nodes.find(n=>n.name==="Choose Unused Verified Puzzle").parameters.jsCode;
const BANK=JSON.parse(code.match(/const BANK=(\[[^\n]*\]);/)[1]);
const ex=(await get("executions?workflowId="+QUIZ+"&limit=3&includeData=false")).data||[];
const ok=ex.find(e=>e.status==="success");const d=await get("executions/"+ok.id+"?includeData=true");
const hist=(d.data.resultData.runData["Read Bible Puzzle History"][0].data.main[0]||[]).map(i=>i.json);
hist.push({puzzle_id:d.data.resultData.runData["Choose Unused Verified Puzzle"][0].data.main[0][0].json.puzzleId});
const used=new Set(hist.map(h=>String(h.puzzle_id)));
console.log("HISTORY_ROWS",hist.length,"NONTEST",hist.filter(h=>h.status!=="test-only").length);
BANK.forEach((p,i)=>console.log("BANK",i,used.has(p[0])?"USED":"NEXT",JSON.stringify([p[0],p[1],p[4],p[5],p[6],p[8]])));
