// Small fix: the Reel status was read once, 30 s after finish, and a Reel still being
// processed was recorded as failed (Dec 18: the Reel was in fact published).
// Now the status is read up to 10 times, 30 s apart, until Facebook says published or error.
// Saves a new version, publishes it, reads it back, and rolls back to the old version on any failure.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/U42EdDDy0KfSh6Te';
const active=w=>w.activeVersionId??w.activeVersion?.versionId;
const call=async(method,suffix='',body)=>{
 const r=await fetch(base+suffix,{method,headers:{'X-N8N-API-KEY':process.env.N8N_API_KEY,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('n8n '+method+' '+suffix+' HTTP '+r.status);
 return r.json();
};
const wire=(...names)=>names.map(node=>({node,type:'main',index:0}));
const build=w=>{
 const nodes=structuredClone(w.nodes), connections=structuredClone(w.connections);
 assert.match(w.name,/^Grace In A Minute \| Miracle Story Carousels \(daily\)$/);
 assert.equal(w.settings.timezone,'Asia/Kolkata');
 const get=n=>{const a=nodes.find(x=>x.name===n);assert.ok(a,n);return a;};
 assert.ok(!nodes.some(n=>n.name==='MC FB Reel Settled?'),'Fix already applied');
 const read=get('MC FB Read Reel Status'), out=get('MC FB Reel Outcome');
 assert.deepEqual(connections['MC FB Read Reel Status'],{main:[wire('MC FB Reel Outcome')]});
 const from="const published=j.status?.video_status==='ready' && j.status?.publishing_phase?.status==='complete';";
 assert.equal(out.parameters.jsCode.split(from).length,2,'outcome line');
 out.parameters.jsCode=out.parameters.jsCode.replace(from,"const published=j.status?.publishing_phase?.status==='complete' || j.status?.publishing_phase?.publish_status==='published';");
 const expr="={{ $json.status?.publishing_phase?.status === 'complete' || $json.status?.publishing_phase?.publish_status === 'published' || $json.status?.publishing_phase?.status === 'error' || $json.status?.video_status === 'error' || $runIndex >= 9 }}";
 nodes.push({id:randomUUID(),name:'MC FB Reel Settled?',type:'n8n-nodes-base.if',typeVersion:2,position:[read.position[0]+130,read.position[1]+160],
  parameters:{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'loose'},conditions:[{id:randomUUID(),leftValue:expr,rightValue:'',operator:{type:'boolean',operation:'true',singleValue:true}}],combinator:'and'},options:{}}});
 connections['MC FB Read Reel Status']={main:[wire('MC FB Reel Settled?')]};
 connections['MC FB Reel Settled?']={main:[wire('MC FB Reel Outcome'),wire('MC FB Allow Processing')]};
 return {name:w.name,nodes,connections,settings:w.settings,...(w.staticData==null?{}:{staticData:w.staticData})};
};
assert.ok(process.env.N8N_API_KEY,'secret');
const before=await call('GET');
assert.ok(before.active&&active(before)===before.versionId,'Stop: inactive or unpublished edits');
const body=build(before);
console.log('Checks passed; ROLLBACK version '+before.versionId);
const saved=await call('PUT','',body);
assert.ok(saved.versionId&&saved.versionId!==before.versionId,'No new version');
try{
 await call('POST','/activate',{versionId:saved.versionId});
 const back=await call('GET');
 assert.ok(back.active);assert.equal(active(back),saved.versionId);
 assert.deepEqual(back.connections['MC FB Reel Settled?'],body.connections['MC FB Reel Settled?']);
 assert.equal(back.nodes.length,before.nodes.length+1);
 const t=back.nodes.find(n=>n.name==='MC Schedule'||n.type.endsWith('scheduleTrigger'));
 console.log('READBACK active=true version='+saved.versionId+' nodes='+back.nodes.length+' trigger='+JSON.stringify(t?.parameters?.rule??{}));
}catch(e){
 await call('POST','/activate',{versionId:before.versionId});
 const rb=await call('GET');console.log('ROLLED BACK to',active(rb));
 throw e;
}
