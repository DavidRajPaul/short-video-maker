import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {quizNodes,modes,enrich,wrap} from './grace-seo-quiz-canary.mjs';
const key=process.env.N8N_API_KEY;if(!key)throw Error('credential unavailable');
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/',id='nB10Ub0ZIxCe5gHI';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
async function get(path){const r=await fetch(base+path,{headers:{'X-N8N-API-KEY':key},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('GET HTTP '+r.status);return r.json();}
const w=await get('workflows/'+id),a=w.activeVersion;
assert.ok(w.active&&a?.nodes&&a.versionId===w.activeVersionId,'active graph unavailable');
const graph={nodes:a.nodes,connections:a.connections};
// New production baseline contains both paper card and SEO canary. Never rewrap it.
assert.equal(a.versionId,'150c226c-4ee9-4fe4-a544-786fd8646934','live version changed; inspect again');
const selector=graph.nodes.filter(n=>n.name==='Choose Unused Verified Puzzle');
assert.equal(selector.length,1);
const code=selector[0].parameters?.jsCode??'';
assert.ok(/\bquizCard\b/.test(code),'quizCard missing');
assert.ok(/\bdesign\s*:\s*['"]paper['"]/.test(code),'paper design missing');
for(const field of ['number','testament','difficulty','sceneKey'])assert.ok(new RegExp('\\b'+field+'\\b').test(code),'missing paper card field '+field);
for(const [platform,name] of Object.entries(quizNodes)){
 const nodes=graph.nodes.filter(n=>n.name===name);
 assert.equal(nodes.length,1);assert.ok(!nodes[0].disabled);
 const actual=nodes[0].parameters?.jsCode??'';
 const start='/* GRACE_SEO_CANARY_V1 */\nconst __graceOriginal = await (async()=>{\n';
 const end='\n})();\ntry {\n';
 const boundary=actual.lastIndexOf(end);
 assert.ok(actual.startsWith(start)&&boundary>start.length,'SEO wrapper absent '+platform);
 const original=actual.slice(start.length,boundary);
 assert.ok(wrap(original,platform)===actual,'SEO wrapper drift '+platform);
 assert.ok(graph.connections[name]?.main?.flat()?.length===1&&graph.connections[name].main.flat()[0].node==='Publish Quiz to '+platform,'publisher boundary drift '+platform);
}
console.log(JSON.stringify({paperCardContract:'present in selector source',seoWrappersIntact:3,activeVersion:a.versionId,graphHash:hash(graph),liveWrites:0}));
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
console.log(JSON.stringify({status:'PASS',activeVersion:a.versionId,graphHash:hash(graph),paperCardContract:'static verified',liveWrites:0}));
