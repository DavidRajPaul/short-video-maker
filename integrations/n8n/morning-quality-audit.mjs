// Read-only structural audit. Never print raw workflows, credentials or unpublished content.
const ROOT='https://meetdavidraj7.n8n-wsk.com/api/v1/';
const ID='TCMiKoaj2xkNvK1L';
const key=process.env.N8N_API_KEY;
if(!key) throw Error('Missing n8n connection');
async function get(path){const r=await fetch(ROOT+path,{headers:{'X-N8N-API-KEY':key},signal:AbortSignal.timeout(25000)}); if(!r.ok)throw Error('GET failed HTTP '+r.status);return r.json()}
const w=await get('workflows/'+ID);
if(!w.active||w.activeVersion?.versionId!==w.activeVersionId)throw Error('Active graph unavailable');
const names=['Init Config','Build Gemini Prompt','Parse Script','Map Script to Expressive Adapter','Expressive Narration Adapter'];
console.log(JSON.stringify({activeVersionId:w.activeVersionId,draftVersionId:w.versionId,active:w.active,fixNodes:names.map(name=>{const n=w.activeVersion.nodes.find(x=>x.name===name);return {name,found:!!n,type:n?.type,mode:n?.parameters?.mode,codeMarker:n?.parameters?.jsCode?.match(/grace-variety v\d+/)?.[0]||null}}),nodeNames:w.activeVersion.nodes.map(n=>n.name)}));
function shape(v,depth=0){if(depth>=4)return Array.isArray(v)?'array':typeof v;if(Array.isArray(v))return {array:v.length,first:shape(v[0],depth+1)};if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).slice(0,100).filter(k=>/^[a-zA-Z_][a-zA-Z_0-9 -]{0,60}$/.test(k)).map(k=>[k,shape(v[k],depth+1)]));return typeof v}
const es=await get('executions?workflowId='+ID+'&status=success&limit=10');
let matched=false;
for(const e of es.data||[]){
 const ex=await get('executions/'+e.id+'?includeData=true');
 const data=ex.data?.resultData?.runData||{};
 const getj=n=>data[n]?.at(-1)?.data?.main?.[0]?.[0]?.json;
 const init=getj('Init Config');if(init?.format!=='morning_prayer')continue;
 const results={id:e.id,format:init.format};
 for(const n of names)results[n]=shape(getj(n));
 console.log('MORNING_CONTRACT '+JSON.stringify(results));
 matched=true;break;
}
if(!matched)throw Error('No saved successful morning execution available');
