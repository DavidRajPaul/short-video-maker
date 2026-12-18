// Read-only. Countdown child: how title, description and tags reach each platform. Public post text only; URLs and secrets redacted; no node code printed.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const get=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error("HTTP "+r.status+" "+p.split("?")[0]);return r.json();};
const red=v=>JSON.parse(JSON.stringify(v,(k,x)=>{if(/token|secret|key|password|auth|signature|credential/i.test(k))return "<redacted>";if(typeof x==="string")return x.replace(/https?:\/\/\S+/g,"<url>").slice(0,600);return x;}));
const W="lw6IvbrIW71nU1nO";
const w=await get("workflows/"+W);const g=w.activeVersion||w;
console.log("WF "+JSON.stringify({name:w.name,active:w.active,versionId:w.versionId,activeVersionId:w.activeVersionId,nodes:g.nodes.length}));
for(const n of g.nodes){
  const c=n.parameters?.jsCode;
  const info={name:n.name,type:n.type.replace("n8n-nodes-base.",""),tv:n.typeVersion,retry:n.retryOnFail,tries:n.maxTries,onError:n.onError};
  if(typeof c==="string"){const L=c.split("\n");info.lines=L.length;info.refs=[...new Set((c.match(/\$\(['"][^'"]+['"]\)/g)||[]))].slice(0,8);info.seoLines=L.map((l,i)=>[i+1,l]).filter(([,l])=>/\b(title|description|tags|hashtags|caption)\b/.test(l)).slice(0,14).map(([i,l])=>({line:i,words:(l.match(/[A-Za-z_]{3,}/g)||[]).slice(0,14)}));}
  if(n.type.endsWith("executeWorkflow"))info.wf=typeof n.parameters?.workflowId==="object"?n.parameters.workflowId.value:n.parameters?.workflowId;
  if(n.type.endsWith("httpRequest"))info.http={method:n.parameters?.method,bodyKeys:Object.keys(n.parameters||{})};
  console.log("NODE "+JSON.stringify(info));
}
console.log("CONN "+JSON.stringify(Object.fromEntries(Object.entries(g.connections).map(([k,v])=>[k,(v.main||[]).map(a=>(a||[]).map(x=>x.node))]))));
const x=await get("executions/2559?includeData=true");const rd=x.data.resultData.runData;
for(const name of Object.keys(rd)){if(!/Prepare|Publish Christmas|Record|Create PRIVATE|Shared Publisher Input|Verify Permanent/i.test(name))continue;
  const last=rd[name][rd[name].length-1];const j=last?.data?.main?.flatMap(a=>a||[])[0]?.json;
  console.log("DATA "+name+" "+JSON.stringify(red(j)).slice(0,2500));}
// publisher workflow facts
const p=await get("workflows/UyXSFUjWdkjuqK1p");const pg=p.activeVersion||p;
console.log("PUB "+JSON.stringify({name:p.name,nodes:pg.nodes.length}));
for(const n of pg.nodes){const c=n.parameters?.jsCode;if(typeof c!=="string")continue;const L=c.split("\n");
  const hits=L.map((l,i)=>[i+1,l]).filter(([,l])=>/\b(title|description|tags|caption|hashtags)\b/.test(l)&&/(length|slice|join|\+|=)/.test(l)).slice(0,10);
  if(hits.length)console.log("PUBNODE "+JSON.stringify({name:n.name,lines:L.length,hits:hits.map(([i,l])=>({line:i,nums:(l.match(/\b\d+\b/g)||[]).slice(0,5),words:(l.match(/[A-Za-z_]{3,}/g)||[]).slice(0,14)}))}));}
