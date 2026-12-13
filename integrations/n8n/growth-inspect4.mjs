// Read-only. Why the Dec 13 evening run failed. Prints node names, statuses, error text and counts only.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const get=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error("HTTP "+r.status+" "+p.split("?")[0]);return r.json();};
const clip=s=>String(s??"").replace(/https?:\/\/\S+/g,"<url>").slice(0,240);
const interesting=/gemini|validat|storyboard|hashtag|review|reflection|parse|format|accept|fallback|retry|prompt/i;
function shape(j){
  if(!j||typeof j!=="object")return typeof j;
  const o={keys:Object.keys(j).slice(0,25)};
  const h=j.hashtags??j.hashTags;
  if(h!==undefined){const arr=Array.isArray(h)?h:String(h).split(/[\s,]+/).filter(Boolean);o.hashtagsType=Array.isArray(h)?"array":typeof h;o.hashtagCount=arr.length;o.hashtagsWithHash=arr.filter(x=>String(x).startsWith("#")).length;o.hashtagSamples=arr.slice(0,6).map(x=>String(x).slice(0,20));}
  for(const k of ["storyboard","scenes","reflection","reviewed_reflection","description","title","headline","error","errors","reason","valid","ok","status","fatal"]) if(j[k]!==undefined){const v=j[k];o[k]=Array.isArray(v)?("array:"+v.length):typeof v==="string"?("str:"+v.length+(["error","reason","status","errors"].includes(k)?" "+clip(v):"")):typeof v==="object"?"obj":String(v);}
  if(typeof j.text==="string")o.textLen=j.text.length;
  return o;
}
async function show(wfId,label,n){
  const list=await get(`executions?workflowId=${wfId}&limit=${n}`);
  for(const e of list.data){
    const x=await get(`executions/${e.id}?includeData=true`);
    const rd=x.data?.resultData||{};
    console.log("### "+label+" exec "+e.id+" "+x.status+" start "+x.startedAt+" lastNode "+(rd.lastNodeExecuted||"")+" err "+clip(rd.error?.message));
    for(const [name,runs] of Object.entries(rd.runData||{})){
      const err=runs.map(r=>r.error?.message).filter(Boolean);
      if(!interesting.test(name)&&!err.length)continue;
      const last=runs[runs.length-1];const items=last?.data?.main?.flatMap(x=>x||[])||[];
      console.log(JSON.stringify({node:name,runs:runs.length,status:runs.map(r=>r.executionStatus),err:err.map(clip),items:items.length,first:shape(items[0]?.json)}));
    }
  }
}
await show("SULIT6FziuqHYS1G","evening",4);
// Validator facts, numbers only, from code nodes mentioning hashtags or reviewed reflection
const w=await get("workflows/SULIT6FziuqHYS1G");const nodes=(w.activeVersion||w).nodes;
for(const n of nodes){const c=n.parameters?.jsCode;if(typeof c!=="string")continue;
  if(!/hashtag|reviewed|reflection|storyboard/i.test(c))continue;
  const lines=c.split("\n");
  const hits=lines.map((l,i)=>[i+1,l]).filter(([,l])=>/hashtag|storyboard|reviewed|No matching/i.test(l)&&/(length|<|>|===|throw|match|test\()/.test(l));
  console.log(JSON.stringify({node:n.name,lines:lines.length,line8HasThrow:/throw/.test(lines[7]||""),line8Words:(lines[7]||"").match(/[A-Za-z_]+/g)?.slice(0,12),checks:hits.slice(0,12).map(([i,l])=>({line:i,nums:(l.match(/\b\d+\b/g)||[]).slice(0,6),words:(l.match(/[A-Za-z_]{4,}/g)||[]).slice(0,10)}))}));
}
