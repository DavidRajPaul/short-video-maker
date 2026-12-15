import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {quizNodes,modes,enrich,wrap,candidate} from './grace-seo-quiz-canary.mjs';
const key=process.env.N8N_API_KEY;if(!key)throw Error('credential unavailable');
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/',id='nB10Ub0ZIxCe5gHI';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
async function get(path){const r=await fetch(base+path,{headers:{'X-N8N-API-KEY':key},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('GET HTTP '+r.status);return r.json();}
const w=await get('workflows/'+id),a=w.activeVersion;
assert.ok(w.active&&a?.nodes&&a.versionId===w.activeVersionId,'active graph unavailable');
const graph={nodes:a.nodes,connections:a.connections};
assert.equal(hash(graph),'7518257b531af8c912e7e9ed4d5eeddbe75294890d3556a113d4446d9bb2a2a7','live version changed; inspect again');
const c=candidate(graph);
const list=await get('executions?workflowId='+id+'&limit=10&includeData=false');
const recent=(list.data??[]).find(x=>x.status==='success');assert.ok(recent,'no successful run available');
const execution=await get('executions/'+encodeURIComponent(recent.id)+'?includeData=true');
const rd=execution.data?.resultData?.runData;assert.ok(rd,'execution data unavailable');
for(const [platform,name] of Object.entries(quizNodes)){
 const runs=rd[name];assert.ok(runs?.length,'missing prior output '+platform);
 const items=runs.at(-1)?.data?.main?.[0];assert.ok(Array.isArray(items)&&items.length,'no prior items '+platform);
 for(const item of items){const p=item.json?.publisherInput;assert.equal(p?.contentType,'bible_quiz');assert.equal(p.mode,modes[platform]);assert.equal(typeof p.description,'string');assert.match(p.description,/ANSWER:/i);}
 const out=enrich(items,platform);assert.equal(out.length,items.length);
 for(let i=0;i<items.length;i++){const before=items[i],after=out[i];const desc=after.json.publisherInput.description;assert.ok(desc.endsWith(before.json.publisherInput.description));assert.deepEqual({...after,json:{...after.json,publisherInput:{...after.json.publisherInput,description:before.json.publisherInput.description}}},before);assert.match(desc,/daily bible quiz/i);}
 assert.deepEqual(enrich(out,platform),out);
 // Execute the actual wrapper with an isolated mock original result, no n8n/network calls.
 const fn=new ((async()=>{}).constructor)('$input',wrap('return $input.all();',platform));assert.deepEqual(await fn({all:()=>items}),out);
 console.log(JSON.stringify({platform,previousExecutionValidated:true,metadataOnly:true,wrapperPassed:true,unchangedOriginalFields:true}));
}
console.log(JSON.stringify({status:'PASS',activeVersion:a.versionId,graphHash:hash(graph),candidateHash:hash(c),liveWrites:0}));
