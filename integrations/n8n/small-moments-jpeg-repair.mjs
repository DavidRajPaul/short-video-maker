import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const id='c0bYeBsqwjDeClzC', start='cfe600a4-e78c-4707-a60f-88964d550e35', ep='/workflows/'+id;
const name='Verify archived identical JPEG';
const key=process.env.N8N_API_KEY;if(!key)throw Error('Missing key');
const host='https://meetdavidraj7.n8n-wsk.com/api/v1';
async function api(path,method='GET',body){
 const r=await fetch(host+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(50000)}); 
 if(!r.ok)throw Error(method+' '+path.split('?')[0]+' HTTP '+r.status);
 const t=await r.text();return t?JSON.parse(t):{};
}
const source=readFileSync('integrations/n8n/small-moments-publisher.mjs','utf8');
const template=n=>source.split('const '+n+'=')[1].split('String.raw\x60')[1].split('\x60;')[0];
const code=template('shaCode')+template('readback');
const exec=await api('/executions/2730?includeData=true'); assert.equal(exec.workflowId,id);
const results=exec.data.resultData.runData;
const item=(name)=>results[name].at(-1).data.main[0][0].json;
const row=item('Select approved date'), archive=item('Archive approved JPEG');
assert.match(archive.url,/^https:\/\/ik\.imagekit\.io\/[A-Za-z0-9/_-]+\.jpe?g$/i);
const res=await fetch(archive.url+'?tr=orig-true',{headers:{Accept:'image/jpeg'},signal:AbortSignal.timeout(25000),redirect:'error'});assert.ok(res.ok);
const bytes=Buffer.from(await res.arrayBuffer());assert.equal(bytes.length,947427);
const hash=createHash('sha256').update(bytes).digest('hex');
assert.equal(hash,'d9448db98157deb6d543f1bf26a399ad00a16f13e144c4a2206de34460424b28');assert.equal(hash,row.sha256);
const run=(fn,raw,q=row)=>fn.call({helpers:{getBinaryDataBuffer:async()=>raw}},n=>({first:()=>({json:n==='Select approved date'?q:archive})}));
const AsyncFn=Object.getPrototypeOf(async()=>{}).constructor;
const current=await api(ep);
assert.equal(current.active,true);assert.equal(current.activeVersionId,start);
if(current.versionId!==start)throw Error('Unpublished draft detected; no writes made');
const existing=current.nodes.filter(n=>n.name===name);assert.equal(existing.length,1);
const before=existing[0].parameters.jsCode;
assert.ok(before.includes("await this.helpers.getBinaryDataBuffer(0,'data')"));
await assert.rejects(run(new AsyncFn('$',before),bytes.toJSON()),/identical approved bytes/);
for(const raw of [bytes,Uint8Array.from(bytes),bytes.toJSON(),bytes.toString('base64')]){
 const receipt=await run(new AsyncFn('$',code),raw,{...row,size_bytes:String(row.size_bytes)});
 assert.equal(receipt[0].json.sha256,hash);
}
const tamper=Buffer.from(bytes);tamper[100]^=1;
await assert.rejects(run(new AsyncFn('$',code),tamper),/identical approved bytes/);
await assert.rejects(run(new AsyncFn('$',code),bytes,{...row,size_bytes:bytes.length+1}),/identical approved bytes/);
console.log('Archived bytes verified; old shape failure reproduced; forms, byte tamper and incorrect length regressions passed');
const snapshot=({name,nodes,connections,settings})=>({name,nodes,connections,settings});
const expected=snapshot(current);const candidate=structuredClone(expected);candidate.nodes.find(n=>n.name===name).parameters.jsCode=code;
const verify=async(graph)=>{const readback=await api(ep);assert.equal(readback.active,true);assert.deepEqual(snapshot(readback),graph);return readback;};
assert.equal((await api(ep)).versionId,start);
const saved=await api(ep+'?publishIfActive=false','PUT',candidate);
const draft=await verify(candidate);
assert.equal(draft.versionId,saved.versionId);
if(draft.activeVersionId!==start)throw Error('Unexpected activation during draft stage; inspect workflow before retry');
try {
 await api(ep+'/publish','POST',{versionId:draft.versionId});
 const live=await verify(candidate);assert.equal(live.activeVersionId,draft.versionId);
 console.log('ACTIVE_VERIFIED '+live.activeVersionId+' ROLLBACK '+start);
} catch(e){
 const state=await api(ep);
 if(state.activeVersionId===draft.versionId){
  await api(ep+'/publish','POST',{versionId:start});
  assert.equal((await api(ep)).activeVersionId,start);
  console.log('Previous active version restored');
 }
 throw e;
}