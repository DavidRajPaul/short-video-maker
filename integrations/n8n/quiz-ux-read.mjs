// Read-only: print the live 4 PM quiz workflow structure and render-request code. No writes.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/",key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const QUIZ="nB10Ub0ZIxCe5gHI";
const red=s=>String(s??"").replace(/\S+@\S+/g,"<email>").replace(/[A-Za-z0-9_\-]{40,}/g,"<long>");
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("GET HTTP "+r.status);return r.json();}
const w=await get("workflows/"+QUIZ);
console.log(JSON.stringify({name:w.name,active:w.active,versionId:w.versionId,activeVersionId:w.activeVersionId,updatedAt:w.updatedAt,nodes:w.nodes.length,draftEqualsActive:JSON.stringify(w.nodes)===JSON.stringify(w.activeVersion?.nodes)}));
const g=w.activeVersion?.nodes?w.activeVersion:w;
for(const n of g.nodes){
  console.log("NODE",JSON.stringify({name:n.name,type:n.type,next:(g.connections[n.name]?.main||[]).map(b=>(b||[]).map(c=>c.node))}));
}
for(const n of g.nodes){
  const p=n.parameters||{};
  if(n.type.includes("code")){
    let code=p.jsCode||"";
    code=code.replace(/const BANK=\[[^\n]*\];/,m=>"const BANK=<"+JSON.parse(m.slice(11,-1)).length+" items>;");
    console.log("\n===== CODE: "+n.name+" =====\n"+red(code));
  }
  if(n.type.includes("httpRequest")) console.log("\n===== HTTP: "+n.name+" =====\n"+red(JSON.stringify({method:p.method,url:p.url,jsonBody:p.jsonBody,body:p.bodyParameters,specifyBody:p.specifyBody,options:p.options}).slice(0,1500)));
  if(n.type.includes("googleSheets")) console.log("\n===== SHEETS: "+n.name+" =====\n"+red(JSON.stringify({operation:p.operation,sheet:p.sheetName?.cachedResultName,columns:p.columns?.value?Object.keys(p.columns.value):undefined})));
}
// Latest executions (status only) and history row shape from the newest successful run.
const ex=(await get("executions?workflowId="+QUIZ+"&limit=8&includeData=false")).data||[];
for(const e of ex)console.log("EXEC",JSON.stringify({id:e.id,status:e.status,mode:e.mode,startedAt:e.startedAt}));
const ok=ex.find(e=>e.status==="success");
if(ok){const d=await get("executions/"+ok.id+"?includeData=true");const run=d.data?.resultData?.runData||{};
 for(const [name,entries] of Object.entries(run)){const items=entries?.[0]?.data?.main?.[0]||[];console.log("RUN",JSON.stringify({node:name,items:items.length,keys:Object.keys(items[0]?.json||{}).slice(0,40)}));}
 const hist=run["Read Bible Puzzle History"]?.[0]?.data?.main?.[0]||[];
 console.log("HISTORY",JSON.stringify(hist.map(i=>({id:i.json.puzzle_id,status:i.json.status,pub:i.json.published_at??i.json.published_at_utc,created:i.json.created_at_utc}))));
 const ch=run["Choose Unused Verified Puzzle"]?.[0]?.data?.main?.[0]?.[0]?.json;
 if(ch)console.log("CHOSEN",red(JSON.stringify(ch).slice(0,2500)));
}
