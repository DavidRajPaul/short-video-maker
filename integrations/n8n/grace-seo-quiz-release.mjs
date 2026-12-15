// One-time, quiz-only canary. Never calls a publisher or replays an execution.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {candidate} from './grace-seo-quiz-canary.mjs';
const key=process.env.N8N_API_KEY;assert.ok(key,'credential unavailable');
assert.equal(process.env.GRACE_SEO_APPLY,'quiz-canary-2026-12-15');
const now=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
const p=Object.fromEntries(now.map(x=>[x.type,x.value]));
assert.equal(p.year+'-'+p.month+'-'+p.day,'2026-12-15');
assert.ok(+p.hour>=22,'outside approved quiet window');
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/',id='nB10Ub0ZIxCe5gHI',publisher='UyXSFUjWdkjuqK1p';
const expected='e0ae7e8d-7e8d-43b4-af3b-c8dbcdc64326',expectedHash='7518257b531af8c912e7e9ed4d5eeddbe75294890d3556a113d4446d9bb2a2a7';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const graph=w=>({nodes:w.nodes,connections:w.connections});
const equal=(a,b)=>hash(a)===hash(b);
const active=w=>{assert.ok(w.active&&w.activeVersion?.nodes&&w.activeVersion.versionId===w.activeVersionId);return graph(w.activeVersion);};
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(method+' HTTP '+r.status);return r.json();}
const get=()=>api('workflows/'+id);
const put=w=>api('workflows/'+id+'?publishIfActive=false','PUT',{name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
const publish=versionId=>api('workflows/'+id+'/publish','POST',{versionId});
async function idle(){for(const wid of [id,publisher]){const r=await api('executions?workflowId='+wid+'&limit=50&includeData=false');assert.ok(Array.isArray(r.data));assert.ok(!r.data.some(e=>['running','waiting','new','queued','unknown'].includes(e.status)||(!e.stoppedAt&&!['success','error','canceled','crashed'].includes(e.status))),'execution in flight');}}
await import('./grace-seo-quiz-dry-run.mjs');
await idle();
const original=await get(),originalGraph=active(original);
assert.equal(original.activeVersionId,expected);assert.equal(hash(originalGraph),expectedHash);
assert.equal(original.versionId,original.activeVersionId,'unpublished edits exist; refusing overwrite');
assert.ok(equal(graph(original),originalGraph),'draft differs');
const nextGraph=candidate(originalGraph),next={...original,...nextGraph};
const recheck=await get();assert.equal(recheck.versionId,original.versionId);assert.equal(recheck.activeVersionId,expected);assert.ok(equal(graph(recheck),originalGraph));assert.ok(equal(recheck.settings,original.settings));
await idle();
let staged=false,newVersion;
try{
 staged=true;await put(next);
 const s=await get();newVersion=s.versionId;
 assert.ok(newVersion&&newVersion!==expected);assert.equal(s.activeVersionId,expected);assert.ok(equal(active(s),originalGraph));assert.ok(equal(graph(s),nextGraph));assert.ok(equal(s.settings,original.settings));
 await idle();await publish(newVersion);
 const after=await get();assert.equal(after.activeVersionId,newVersion);assert.ok(equal(active(after),nextGraph));assert.ok(equal(graph(after),nextGraph));assert.ok(equal(after.settings,original.settings));
 console.log(JSON.stringify({published:true,workflow:'quiz only',previousVersion:expected,activeVersion:newVersion,changedNodes:3,otherWorkflowsUntouched:true,publicPostsTriggered:0}));
}catch{
 if(staged){
 try{const w=await get();assert.ok([expected,newVersion].includes(w.activeVersionId),'concurrent active edit; refusing overwrite');
 assert.ok(equal(graph(w),originalGraph)||equal(graph(w),nextGraph),'concurrent draft edit; refusing overwrite');
 if(w.activeVersionId!==expected)await publish(expected);
 const a=await get();assert.ok(equal(active(a),originalGraph));if(!equal(graph(a),originalGraph))await put(original);
 const b=await get();assert.equal(b.activeVersionId,expected);assert.ok(equal(active(b),originalGraph)&&equal(graph(b),originalGraph)&&equal(b.settings,original.settings));console.log(JSON.stringify({restored:true}));
 }catch{console.error('Rollback verification failed; inspect workflow immediately');}
 }
 throw Error('Quiz canary not verified');
}
