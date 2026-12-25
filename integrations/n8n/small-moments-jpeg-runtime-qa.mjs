import {randomUUID,randomBytes,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
const base='https://meetdavidraj7.n8n-wsk.com', parent='c0bYeBsqwjDeClzC', version='1736f313-7a7e-443e-9822-cebfefb8b85c', name='Verify archived identical JPEG';
const key=process.env.N8N_API_KEY; if(!key)throw Error('Missing key');
async function api(path,method='GET',body){
 const r=await fetch(base+'/api/v1'+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(50000)});
 if(!r.ok)throw Error(method+' '+path.split('?')[0]+' HTTP '+r.status);
 const t=await r.text();return t?JSON.parse(t):{};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const live=await api('/workflows/'+parent);
assert.equal(live.activeVersionId,version);assert.equal(live.versionId,version);
const oldVerifier=live.nodes.find(n=>n.name===name).parameters.jsCode;
const source=readFileSync('integrations/n8n/small-moments-publisher.mjs','utf8');
const template=n=>source.split('const '+n+'=')[1].split('String.raw\x60')[1].split('\x60;')[0];
const verifier=template('shaCode')+template('readback');
const extractParameters={operation:'binaryToPropery',binaryPropertyName:'data',destinationKey:'archiveBase64',options:{}};
const sourceNode=live.nodes.find(n=>n.name==='Read archived JPEG');
assert.ok(oldVerifier.includes('Unsupported n8n binary buffer representation'));assert.ok(verifier.includes('archiveBase64'));
const testRows=[];
for(const run of [2730,2750]){
 const x=await api('/executions/'+run+'?includeData=true');assert.equal(x.workflowId,parent);
 const data=x.data.resultData.runData;
 const first=n=>data[n].at(-1).data.main[0][0].json;
 const row=first('Select approved date'),archive=first('Archive approved JPEG');
 assert.match(archive.url,/^https:\/\/ik\.imagekit\.io\/[A-Za-z0-9/_-]+\.jpe?g$/i);
 const response=await fetch(archive.url+'?tr=orig-true',{headers:{Accept:'image/jpeg'},redirect:'error',signal:AbortSignal.timeout(30000)});
 assert.ok(response.ok);const bytes=Buffer.from(await response.arrayBuffer());
 assert.equal(bytes.length,Number(row.size_bytes));assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
 testRows.push({row:{content_id:row.content_id,content_type:row.content_type,date_ist:row.date_ist,approval:row.approval,size_bytes:row.size_bytes,sha256:row.sha256},archive:{url:archive.url}});
}
let credential,id;
const pass=randomBytes(32).toString('hex'), route='small-moments-private-qa-'+randomUUID();
const nodes=[],connections={};
const add=(name,type,typeVersion,parameters,extra={})=>{const n={name,id:randomUUID(),type,typeVersion,position:[nodes.length*200,0],parameters,...extra};nodes.push(n);return name;};
const link=(a,b)=>{connections[a]={main:[[{node:b,type:'main',index:0}]]};};
const code=(name,jsCode)=>add(name,'n8n-nodes-base.code',2,{mode:'runOnceForAllItems',jsCode});
try {
 // Real n8n header auth; the random endpoint is never printed or given to any public service.
 credential=(await api('/credentials','POST',{name:'TEMP Small Moments integrity QA '+randomUUID(),type:'httpHeaderAuth',data:{name:'x-qa-secret',value:pass}})).id;
 if(!credential)throw Error('No QA credential ID');
 add('Private QA trigger','n8n-nodes-base.webhook',2.1,{httpMethod:'POST',path:route,authentication:'headerAuth',responseMode:'onReceived',options:{}},{webhookId:randomUUID(),credentials:{httpHeaderAuth:{id:credential}}});
 const select=code('Select approved date','const dates='+JSON.stringify(testRows.map(x=>x.row))+'; const idx=Number($input.first().json.body.index); if(!Number.isInteger(idx)||idx<0||idx>=dates.length)throw Error("Invalid QA index"); return [{json:dates[idx]}];');
 link('Private QA trigger',select);
 const archive=code('Archive approved JPEG','const archive='+JSON.stringify(testRows.map(x=>({url:x.archive.url})))+'; const index=Number($("Private QA trigger").first().json.body.index); return [{json:archive[index]}];');
 link(select,archive);
 const get=add('Read archived JPEG',sourceNode.type,sourceNode.typeVersion,sourceNode.parameters);link(archive,get);
 // Apply precisely the live code, while returning ONLY a small integrity receipt.
 const diag=code('Binary helper shape only',"let shape; try { const x=await this.helpers.getBinaryDataBuffer(0,'data');shape={kind:typeof x,constructorName:String(x?.constructor?.name??'').slice(0,32),view:ArrayBuffer.isView(x),isBuffer:Buffer.isBuffer(x),length:Number.isSafeInteger(x?.length)?x.length:null,byteLength:Number.isSafeInteger(x?.byteLength)?x.byteLength:null,knownFields:['data','type','length','byteLength'].filter(k=>Object.prototype.hasOwnProperty.call(x??{},k)),keyCount:x&&typeof x==='object'?Object.keys(x).length:0};} catch(e){shape={kind:'helper_error'};} return [{json:{shape},binary:$input.first().binary}];");link(get,diag);
 const extract=add('Extract archived JPEG bytes','n8n-nodes-base.extractFromFile',1,extractParameters);link(diag,extract);
 const verify=code('Verify archived identical JPEG','const original=async()=>{'+verifier+'}; const receipt=await original(); const r=$("Select approved date").first().json; if(receipt[0].json.sha256!==r.sha256)throw Error("Receipt mismatch"); return [{json:{digestEqual:true,contentId:r.content_id}}];');
 link(extract,verify);
 const getTamper=add('Read archived JPEG again',sourceNode.type,sourceNode.typeVersion,{...sourceNode.parameters,url:"={{ $('Archive approved JPEG').first().json.url + '?tr=orig-true' }}"});link(verify,getTamper);const extractTamper=add('Extract archived JPEG bytes again','n8n-nodes-base.extractFromFile',1,extractParameters);link(getTamper,extractTamper);
 // Same actual downloaded bytes and verifier, with one byte intentionally modified in memory.
 const mutated=verifier.replace("const expected=Number(r.size_bytes);","b[100]=b[100]^1; const expected=Number(r.size_bytes);");
 if(mutated===verifier)throw Error('Tamper test could not insert mutation');
 const tamper=code('Tamper rejection receipt','try { const bad=async()=>{'+mutated+'}; await bad(); } catch(e) { if(String(e.message)!=="ImageKit did not return identical approved bytes")throw e; return [{json:{tamperRejected:true}}]; } throw Error("Tamper must be rejected");');
 link(extractTamper,tamper);
 id=(await api('/workflows','POST',{name:'TEMP Small Moments private archive QA '+randomUUID(),nodes,connections,settings:{timezone:'Asia/Kolkata',executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}})).id;
 if(!id)throw Error('No QA workflow ID');
 await api('/workflows/'+id+'/activate','POST');
 for(let idx=0;idx<testRows.length;idx++){
  const before=await api('/executions?workflowId='+id+'&limit=20');const old=new Set(before.data.map(x=>x.id));
  const trigger=await fetch(base+'/webhook/'+route,{method:'POST',headers:{'x-qa-secret':pass,'Content-Type':'application/json'},body:JSON.stringify({index:idx}),signal:AbortSignal.timeout(20000)});
  assert.equal(trigger.status,200);
  let passed=false;
  for(let i=0;i<35;i++){await sleep(1500);const list=await api('/executions?workflowId='+id+'&limit=20');const x=list.data.find(e=>!old.has(e.id)&&e.status!=='running'&&e.status!=='new'&&e.status!=='waiting');if(!x)continue;
   const exec=await api('/executions/'+x.id+'?includeData=true');const data=exec.data.resultData.runData;
   const first=n=>data[n]?.at(-1)?.data?.main?.[0]?.[0]?.json;
   if(x.status!=='success'){const err=exec.data.resultData.error;console.log('QA execution failed at '+String(err?.node?.name??'unknown')+' '+String(err?.message??'unknown').replace(/https?:\/\/\S+/g,'[URL]').slice(0,200));throw Error('Runtime QA execution failed');}
   assert.equal(first('Verify archived identical JPEG')?.digestEqual,true);
   assert.equal(first('Tamper rejection receipt')?.tamperRejected,true);
   console.log('RUNTIME_QA_PASS '+testRows[idx].row.date_ist+' digestEqual=true tamperRejected=true helperShape='+JSON.stringify(first('Binary helper shape only')?.shape));passed=true;break;
  }
  if(!passed)throw Error('Runtime QA polling expired');
 }
} finally {
 try {if(id){try{await api('/workflows/'+id+'/deactivate','POST');}finally{await api('/workflows/'+id,'DELETE');console.log('Temporary validation workflow removed');}}} finally {if(credential){await api('/credentials/'+credential,'DELETE');console.log('Temporary QA credential removed');}}
}
const after=await api('/workflows/'+parent);assert.equal(after.activeVersionId,version);assert.equal(after.versionId,version);
console.log('Actual runtime tests passed; no publishing nodes in QA');
const snapshot=({name,nodes,connections,settings})=>({name,nodes,connections,settings});
const original=snapshot(after),candidate=structuredClone(original);
const oldEdge=candidate.connections['Read archived JPEG'].main[0];
if(oldEdge.length!==1||oldEdge[0].node!==name)throw Error('Unexpected source edge');
const extractName='Extract archived JPEG bytes';
if(candidate.nodes.some(n=>n.name===extractName))throw Error('Unexpected preexisting extract');
const before=candidate.nodes.find(n=>n.name===name);
before.parameters.jsCode=verifier;
const [px,py]=before.position;
candidate.nodes.push({name:extractName,id:randomUUID(),type:'n8n-nodes-base.extractFromFile',typeVersion:1,position:[px-100,py+100],parameters:extractParameters});
candidate.connections['Read archived JPEG'].main[0]=[{node:extractName,type:'main',index:0}];
candidate.connections[extractName]={main:[oldEdge]};
const eq=(a,b)=>{if(!isDeepStrictEqual(a,b))throw Error('Parent graph readback mismatch');};
const latest=await api('/workflows/'+parent);assert.equal(latest.versionId,version);assert.equal(latest.activeVersionId,version);
const saved=await api('/workflows/'+parent+'?publishIfActive=false','PUT',candidate);
const draft=await api('/workflows/'+parent);eq(snapshot(draft),candidate);assert.equal(draft.activeVersionId,version);assert.equal(draft.versionId,saved.versionId);
try{
 await api('/workflows/'+parent+'/publish','POST',{versionId:draft.versionId});
 const deployed=await api('/workflows/'+parent);eq(snapshot(deployed),candidate);assert.equal(deployed.activeVersionId,draft.versionId);
 console.log('ACTIVE_VERIFIED '+deployed.activeVersionId+' ROLLBACK '+version);
}catch(e){
 const state=await api('/workflows/'+parent);
 if(state.activeVersionId===draft.versionId){await api('/workflows/'+parent+'/publish','POST',{versionId:version});assert.equal((await api('/workflows/'+parent)).activeVersionId,version);}
 throw e;
}