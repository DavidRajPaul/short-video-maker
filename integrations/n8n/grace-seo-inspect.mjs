// Read-only inspection. Never emit raw workflow, code, expressions, credentials or tokens.
import {createHash} from 'node:crypto';
const key=process.env.N8N_API_KEY;
if(!key)throw Error('n8n access unavailable');
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/';
for(const [label,id] of [['daily','TCMiKoaj2xkNvK1L'],['quiz','nB10Ub0ZIxCe5gHI'],['countdown','lw6IvbrIW71nU1nO'],['publisher','UyXSFUjWdkjuqK1p']]){
 const r=await fetch(base+'workflows/'+id,{headers:{'X-N8N-API-KEY':key},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error(label+' GET HTTP '+r.status);
 const w=await r.json();
 const a=w.activeVersion;
 if(!w.active||!a?.nodes||a.versionId!==w.activeVersionId)throw Error(label+' active version cannot be proven');
 const graph={nodes:a.nodes,connections:a.connections};
 const sha=createHash('sha256').update(JSON.stringify(graph)).digest('hex');
 const safe=s=>typeof s==='string'&&/^[A-Za-z0-9 _().&:-]{1,100}$/.test(s)?s:'[redacted]';
 const fields=['caption','description','short_title','title','format','contentType','publisherInput','tags','hashtags','videoUrl','mode'];
 const nodes=a.nodes.map(n=>{
  const p=JSON.stringify(n.parameters??{});
  return {name:safe(n.name),type:safe(n.type),fields:fields.filter(f=>new RegExp('\\b'+f+'\\b','i').test(p)),next:(a.connections?.[n.name]?.main??[]).flat().map(x=>safe(x.node))};
 });
 console.log(JSON.stringify({label,active:true,version:safe(a.versionId),sha,nodeCount:nodes.length,metadataCandidates:nodes.filter(n=>n.fields.some(f=>['caption','description','publisherInput'].includes(f))),inFlightCheck:'required before deployment'}));
}
