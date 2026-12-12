// Read-only structure check for the Grace growth changes (12 Dec 2026). Changes nothing.
// Prints node names, types, retry flags, trigger rules, host names, field references and
// execution outcomes. Never prints code, credentials, headers, query strings or tokens.
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("GET "+p.split("?")[0]+" "+r.status);return r.json();};
const red=s=>String(s??"").replace(/https?:\/\/([^\/\s?]+)[^\s]*/g,"<$1>").replace(/[A-Za-z0-9_\-]{24,}/g,"<id>").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"<email>").slice(0,140);
const ist=t=>t?new Date(new Date(t).getTime()+330*60000).toISOString().slice(5,16).replace("T"," "):"-";
const refs=s=>[...new Set([...String(s).matchAll(/\$\(\s*['"]([^'"]{1,60})['"]\s*\)/g)].map(m=>m[1]))];
const fields=s=>[...new Set([...String(s).matchAll(/\$json(?:\.|\[['"])([A-Za-z_][\w]{0,40})/g)].map(m=>m[1]))];
const WORDS=["description","hashtags","short_title","title","caption","tags","subscribe","PUBLISHED","coverTitle","renderConfig"];
const WF={daily:"TCMiKoaj2xkNvK1L",evening:"SULIT6FziuqHYS1G",quiz:"nB10Ub0ZIxCe5gHI",countdown:"lw6IvbrIW71nU1nO",publisher:"UyXSFUjWdkjuqK1p"};
const since=Date.now()-14*864e5;
for(const [label,id] of Object.entries(WF)){
  const w=await api("workflows/"+id);const g=w.activeVersion?.nodes?w.activeVersion:w;
  console.log("\n### "+label+" | "+red(w.name)+" | active="+w.active+" | nodes="+g.nodes.length+" | errorWorkflow="+Boolean(w.settings?.errorWorkflow)+" | tz="+(w.settings?.timezone??"-")+" | draftDiffers="+(w.versionId!==w.activeVersionId));
  for(const n of g.nodes){
    const p=n.parameters??{};const t=n.type.replace("n8n-nodes-base.","");
    let extra="";
    if(/scheduleTrigger|cron/i.test(t))extra=" rule="+JSON.stringify(p.rule??p.triggerTimes??{});
    if(/httpRequest/.test(t))extra=" host="+(String(p.url??"").match(/https?:\/\/([^\/?]+)/)?.[1]??(String(p.url).startsWith("=")?"expr":"?"))+" method="+(p.method??"GET");
    if(/gmail/i.test(t))extra=" op="+(p.operation??"send")+" subject="+red(p.subject??"");
    if(/googleSheets/i.test(t))extra=" op="+(p.operation??"?")+" sheet="+red(p.sheetName?.cachedResultName??p.sheetName?.value??"");
    if(/youTube|facebook|instagram/i.test(t))extra=" op="+(p.operation??"?")+" res="+(p.resource??"?");
    const code=p.jsCode??"";
    if(code)extra+=" codeLen="+code.length+" words="+WORDS.filter(x=>code.includes(x)).join(",");
    const all=JSON.stringify(p);
    const r=refs(all),f=fields(all);
    console.log("- "+n.name+" ["+t+"]"+(n.disabled?" DISABLED":"")+(n.retryOnFail?" retry="+(n.maxTries??3):"")+(n.onError?" onError="+n.onError:"")+(n.alwaysOutputData?" alwaysOut":"")+extra+(r.length?" refs="+r.join("|"):"")+(f.length&&!code?" fields="+f.slice(0,12).join(","):""));
  }
  const edges=[];for(const [from,o] of Object.entries(g.connections??{}))for(const [kind,outs] of Object.entries(o))(outs??[]).forEach((arr,i)=>(arr??[]).forEach(c=>edges.push(from+(i?"#"+i:"")+(kind!=="main"?"("+kind+")":"")+" -> "+c.node)));
  console.log("EDGES: "+edges.join(" ; "));
  let ex=[],cursor="";for(let k=0;k<4;k++){const r=await api("executions?workflowId="+id+"&limit=100"+(cursor?"&cursor="+cursor:""));ex.push(...r.data);cursor=r.nextCursor;if(!cursor||new Date(r.data.at(-1)?.startedAt).getTime()<since)break;}
  ex=ex.filter(e=>new Date(e.startedAt).getTime()>=since);
  console.log("EXECUTIONS (IST, last 14 days): "+ex.length);
  for(const e of ex.reverse()){
    let detail="";
    if(e.status!=="success"){try{const d=await api("executions/"+e.id+"?includeData=true");const rd=d.data?.resultData;detail=" last="+red(rd?.lastNodeExecuted)+" err="+red(rd?.error?.message??rd?.error?.description??"");}catch(x){detail=" (detail unavailable)";}}
    console.log("  "+ist(e.startedAt)+" -> "+ist(e.stoppedAt)+" "+e.status+" "+e.mode+detail);
  }
}
const all=await api("workflows?limit=100");
console.log("\nALL WORKFLOWS: "+all.data.map(w=>red(w.name)+"("+(w.active?"on":"off")+")").join(" ; "));
