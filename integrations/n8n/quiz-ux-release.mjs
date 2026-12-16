// One-time release of the paper-cut quiz card fields to the quiz workflow only. Never runs or replays a workflow.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {candidate} from './quiz-ux-card.mjs';
const key=process.env.N8N_API_KEY;assert.ok(key,'credential unavailable');
assert.equal(process.env.GRACE_QUIZ_UX_APPLY,'quiz-card-2026-12-16');
const now=new Date();assert.equal(now.toISOString().slice(0,10),'2026-12-16');
const mins=now.getUTCHours()*60+now.getUTCMinutes();assert.ok(mins<10*60+15||mins>11*60+30,'too close to the 4 PM IST run');
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/',id='nB10Ub0ZIxCe5gHI',publisher='UyXSFUjWdkjuqK1p';
const expected='6c84aaf2-eb17-4adf-afad-13136b5f98b6';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const graph=w=>({nodes:w.nodes,connections:w.connections});
const equal=(a,b)=>hash(a)===hash(b);
const active=w=>{assert.ok(w.active&&w.activeVersion?.nodes&&w.activeVersion.versionId===w.activeVersionId);return graph(w.activeVersion);};
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(method+' HTTP '+r.status);return r.json();}
const get=()=>api('workflows/'+id);
const put=w=>api('workflows/'+id+'?publishIfActive=false','PUT',{name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
const publish=versionId=>api('workflows/'+id+'/publish','POST',{versionId});
async function idle(){for(const wid of [id,publisher]){const r=await api('executions?workflowId='+wid+'&limit=50&includeData=false');assert.ok(Array.isArray(r.data));assert.ok(!r.data.some(e=>['running','waiting','new','queued','unknown'].includes(e.status)||(!e.stoppedAt&&!['success','error','canceled','crashed'].includes(e.status))),'execution in flight');}}
await idle();
const original=await get(),originalGraph=active(original);
assert.equal(original.activeVersionId,expected,'quiz workflow changed since review; refusing');
assert.equal(original.versionId,original.activeVersionId,'unpublished edits exist; refusing overwrite');
assert.ok(equal(graph(original),originalGraph),'draft differs');
const nextGraph=candidate(originalGraph),next={...original,...nextGraph};
const changed=nextGraph.nodes.filter((n,i)=>!equal(n,originalGraph.nodes[i])).map(n=>n.name);
assert.deepEqual(changed,['Choose Unused Verified Puzzle']);
let staged=false,newVersion;
try{
 const recheck=await get();assert.equal(recheck.versionId,original.versionId);assert.ok(equal(graph(recheck),originalGraph));
 await idle();staged=true;await put(next);
 const s=await get();newVersion=s.versionId;
 assert.ok(newVersion&&newVersion!==expected);assert.equal(s.activeVersionId,expected);assert.ok(equal(graph(s),nextGraph));assert.ok(equal(s.settings,original.settings));
 await idle();await publish(newVersion);
 const after=await get();assert.equal(after.activeVersionId,newVersion);assert.ok(equal(active(after),nextGraph));assert.ok(equal(after.settings,original.settings));
 console.log(JSON.stringify({published:true,workflow:'quiz only',previousVersion:expected,activeVersion:newVersion,changedNodes:changed}));
}catch(e){
 console.error('release failed:',e.message);
 if(staged){
  try{const w=await get();assert.ok([expected,newVersion].includes(w.activeVersionId),'concurrent active edit; refusing overwrite');
  if(w.activeVersionId!==expected)await publish(expected);
  const a=await get();if(!equal(graph(a),originalGraph))await put(original);
  const b=await get();assert.equal(b.activeVersionId,expected);assert.ok(equal(active(b),originalGraph));console.log(JSON.stringify({restored:true,activeVersion:b.activeVersionId}));
  }catch(r){console.error('Rollback verification failed; inspect workflow immediately:',r.message);}
 }
 process.exit(1);
}
