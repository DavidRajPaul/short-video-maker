import {randomUUID,randomBytes,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
const base='https://meetdavidraj7.n8n-wsk.com', parentId='c0bYeBsqwjDeClzC', sharedId='UyXSFUjWdkjuqK1p', active='d26a817d-8cb8-4772-85b5-76e19e28e238', date='2026-12-25', contentId='small-moments-'+date;
const key=process.env.N8N_API_KEY;if(!key)throw Error('Missing API key');
if(new Date(Date.now()+19800000).toISOString().slice(0,10)!==date)throw Error('Expired recovery date');
const expires=Date.now()+12*60000;
async function api(path,method='GET',body){
 const r=await fetch(base+'/api/v1'+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(50000)});
 if(!r.ok)throw Error(method+' '+path.split('?')[0]+' HTTP '+r.status);
 const t=await r.text();return t?JSON.parse(t):{};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const originalParent=await api('/workflows/'+parentId),originalShared=await api('/workflows/'+sharedId);
assert.equal(originalParent.activeVersionId,active);assert.equal(originalParent.versionId,active);
assert.ok(originalShared.active);
const snap=({name,nodes,connections,settings})=>({name,nodes,connections,settings});
const data=(await api('/executions/2750?includeData=true'));
assert.equal(data.workflowId,parentId);
const run=data.data.resultData.runData;
const first=n=>run[n].at(-1).data.main[0][0].json;
const row=first('Select approved date'),url=first('Archive approved JPEG').url;
assert.equal(row.date_ist,date);assert.equal(row.content_id,contentId);assert.equal(row.approval,'APPROVED');
assert.match(row.sha256,/^[a-f0-9]{64}$/);assert.match(url,/^https:\/\/ik\.imagekit\.io\/[A-Za-z0-9/_-]+\.jpe?g$/i);
for(const platform of ['facebook','instagram'])assert.ok(String(row[platform+'_caption']).length>=5);
const response=await fetch(url+'?tr=orig-true',{headers:{Accept:'image/jpeg'},redirect:'error',signal:AbortSignal.timeout(30000)});assert.ok(response.ok);const bytes=Buffer.from(await response.arrayBuffer());
assert.equal(bytes.length,Number(row.size_bytes));assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
console.log('Pinned approved Dec25 archive exact SHA and size verified');
const pinned={date_ist:date,content_id:contentId,approval:row.approval,size_bytes:Number(row.size_bytes),sha256:row.sha256,facebook_caption:row.facebook_caption,instagram_caption:row.instagram_caption};
const get=(w,n)=>{const x=w.nodes.find(x=>x.name===n);if(!x)throw Error('Missing expected node '+n);return x;};
function add(w,name,type,typeVersion,parameters,extra={}){const n={name,id:randomUUID(),type,typeVersion,position:[0,0],parameters,...extra};w.nodes.push(n);return name;}
const code=(w,name,jsCode)=>add(w,name,'n8n-nodes-base.code',2,{mode:'runOnceForAllItems',jsCode});
const edge=node=>({node,type:'main',index:0});
const link=(w,a,b)=>{w.connections[a]={main:[[edge(b)]]};};
const child=structuredClone(snap(originalShared));child.name='TEMP Small Moments Dec25 guarded recovery child';
const norm=get(child,'Normalize Publishing Input'),before=norm.parameters.jsCode;
const old="if(now.slice(0,10)!==date||now.slice(11,16)<'14:30'||now.slice(11,16)>'14:45')throw Error('Outside approved Small Moments slot');";
assert.ok(before.includes(old));
const expected=JSON.stringify({date,sha:row.sha256,url:url+'?tr=orig-true',captions:{publishFacebookPhoto:row.facebook_caption,publishInstagramPhoto:row.instagram_caption},expires});
const gate="const expected="+expected+";if(now.slice(0,10)!==expected.date||Date.now()>expected.expires||date!==expected.date||String(p.sha256)!==expected.sha||imageUrl!==expected.url||description!==expected.captions[mode])throw Error('Recovery scope mismatch or expired');";
norm.parameters.jsCode="const recoveryInput=$input.first()?.json??{};const recoveryP=recoveryInput.publisherInput??recoveryInput;if(recoveryP.contentType!=='small_moments'||!['publishFacebookPhoto','publishInstagramPhoto'].includes(recoveryP.mode))throw Error('Recovery child only accepts exact approved photos');\n"+before.replace(old,gate);
assert.ok(!child.nodes.some(n=>!n.disabled&&/scheduleTrigger|webhook/.test(n.type)));
const photoValidation='Photo validate only?',ledger='Photo read ledger';
assert.deepEqual(child.connections[photoValidation].main[1],[edge(ledger)]);
const fbToken=get(child,'Photo QA existing FB account').parameters.queryParameters.parameters.filter(p=>p.name==='access_token');
const igToken=get(child,'Photo QA existing IG account').parameters.queryParameters.parameters.filter(p=>p.name==='access_token');
assert.equal(fbToken.length,1);assert.equal(igToken.length,1);
const fbHost=get(child,'Photo QA existing FB account').parameters.url,igHost=get(child,'Photo QA existing IG account').parameters.url;
assert.match(fbHost,/\/1106897059166536$/);assert.match(igHost,/\/17841432429680254$/);
const read=(name,url,token,fields,extra=[])=>add(child,name,'n8n-nodes-base.httpRequest',4.2,{method:'GET',url,sendQuery:true,queryParameters:{parameters:structuredClone(token).concat([{name:'fields',value:fields},{name:'limit',value:'50'},...extra])},options:{timeout:25000}});
const fbRead=read('Recovery FB recent posts',fbHost+'/published_posts',fbToken,'id,message,created_time,permalink_url');
const fbPhotos=read('Recovery FB recent photos',fbHost+'/photos',fbToken,'id,name,created_time,link',[{name:'type',value:'uploaded'}]);
const igRead=read('Recovery IG recent media',igHost+'/media',igToken,'id,caption,timestamp,media_type,permalink');
const switchNode=structuredClone(get(child,'Photo Facebook?'));switchNode.name='Recovery FB platform?';switchNode.id=randomUUID();child.nodes.push(switchNode);
child.connections[photoValidation].main[1]=[edge(switchNode.name)]; child.connections[switchNode.name]={main:[[edge(fbRead)],[edge(igRead)]]};
link(child,fbRead,fbPhotos);
const guard=code(child,'Recovery direct duplicate guard',`
const d=$('Normalize Publishing Input').first().json;
const platform=d.mode==='publishFacebookPhoto'?'facebook':'instagram';
const normalize=s=>String(s??'').normalize('NFKC').replace(/\\s+/g,' ').trim();
const check=(out,field,stamp)=>{
 if(!Array.isArray(out.data))throw Error('Meta recent data missing');
 const start=Date.parse('2026-12-25T00:00:00+05:30');
 if(out.data.some(x=>normalize(x[field])===normalize(d.description)))throw Error('Existing matching recent post; no retry');
 if(out.paging?.next&&!out.data.some(x=>Date.parse(String(x[stamp]))<start))throw Error('Recent Meta listing incomplete; cannot exclude duplicate');
};
if(platform==='facebook'){check($('Recovery FB recent posts').first().json,'message','created_time');check($input.first().json,'name','created_time');}
else check($input.first().json,'caption','timestamp');
return [{json:{directDuplicateClear:true,platform}}];
`);
link(child,fbPhotos,guard);link(child,igRead,guard);link(child,guard,ledger);
assert.ok(child.nodes.filter(n=>n.name==='Photo Facebook publish'||n.name==='Photo IG create'||n.name==='Photo IG publish').every(n=>!n.retryOnFail));
let creds,childId,wrapperId;
const secret=randomBytes(32).toString('hex'),route='small-moments-dec25-'+randomUUID();
const results=[];
async function dispose(id){if(!id)return;try{await api('/workflows/'+id+'/deactivate','POST');}finally{await api('/workflows/'+id,'DELETE');}}
try{
 creds=(await api('/credentials','POST',{name:'TEMP Small Moments Dec25 recovery header',type:'httpHeaderAuth',data:{name:'x-qa-secret',value:secret}})).id;
 childId=(await api('/workflows','POST',child)).id;
 await api('/workflows/'+childId+'/activate','POST');
 const w={name:'TEMP Small Moments Dec25 exact archive recovery',nodes:[],connections:{},settings:{timezone:'Asia/Kolkata',executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}};
 const trigger=add(w,'Private exact recovery trigger','n8n-nodes-base.webhook',2.1,{httpMethod:'POST',path:route,authentication:'headerAuth',responseMode:'onReceived',options:{}},{webhookId:randomUUID(),credentials:{httpHeaderAuth:{id:creds}}});
 const select=code(w,'Select approved date','const p='+JSON.stringify(pinned)+';const mode=String($input.first().json.body.mode);if(Date.now()>'+expires+'||!["publishFacebookPhoto","publishInstagramPhoto"].includes(mode))throw Error("Recovery expired or invalid mode");return [{json:{...p,mode}}];');link(w,trigger,select);
 const archive=code(w,'Archive approved JPEG','return [{json:{url:'+JSON.stringify(url)+'}}];');link(w,select,archive);
 for(const n of ['Read archived JPEG','Extract archived JPEG bytes','Verify archived identical JPEG']){w.nodes.push(structuredClone(get(originalParent,n)));}
 link(w,archive,'Read archived JPEG');link(w,'Read archived JPEG','Extract archived JPEG bytes');link(w,'Extract archived JPEG bytes','Verify archived identical JPEG');
 const prepare=code(w,'Prepare exact platform approved photo',"const r=$('Select approved date').first().json; return [{json:{...$input.first().json,description:r.mode==='publishFacebookPhoto'?r.facebook_caption:r.instagram_caption,mode:r.mode}}];");link(w,'Verify archived identical JPEG',prepare);
 const invoke=add(w,'Run guarded shared photo clone','n8n-nodes-base.executeWorkflow',1.3,{source:'database',workflowId:{__rl:true,value:childId,mode:'id'},mode:'once',options:{waitForSubWorkflow:true}});link(w,prepare,invoke);
 const receipt=code(w,'Recovery receipt',"const r=$input.first().json;if(r.contentId!=='"+contentId+"')throw Error('Wrong receipt identity');return [{json:r}];");link(w,invoke,receipt);
 wrapperId=(await api('/workflows','POST',w)).id;await api('/workflows/'+wrapperId+'/activate','POST');
 for(const mode of ['publishFacebookPhoto','publishInstagramPhoto']){
  const platform=mode==='publishFacebookPhoto'?'facebook':'instagram';
  const prior=await api('/executions?workflowId='+wrapperId+'&limit=20');const ids=new Set(prior.data.map(x=>x.id));
  console.log('Beginning single authorized '+platform+' attempt');
  const response=await fetch(base+'/webhook/'+route,{method:'POST',headers:{'x-qa-secret':secret,'Content-Type':'application/json'},body:JSON.stringify({mode}),signal:AbortSignal.timeout(20000)});
  if(response.status!==200){console.log('UNCERTAIN '+platform+' trigger status '+response.status);break;}
  let done=false;
  for(let i=0;i<60;i++){await sleep(1500);const list=await api('/executions?workflowId='+wrapperId+'&limit=20');const e=list.data.find(x=>!ids.has(x.id)&&!['running','new','waiting'].includes(x.status));if(!e)continue;
   const full=await api('/executions/'+e.id+'?includeData=true');const rd=full.data.resultData.runData;
   const rc=rd['Recovery receipt']?.at(-1)?.data?.main?.[0]?.[0]?.json;
   if(e.status==='success'&&rc&&rc.platform===platform&&rc.status==='published'&&/^[0-9_]+$/.test(String(rc.remoteId))&&new RegExp('^https://(?:www\\.)?'+platform+'\\.com/').test(rc.remoteUrl)){results.push(rc);console.log('RECOVERY_PUBLISHED '+platform+' '+rc.remoteId+' '+rc.remoteUrl);}
   else{const err=full.data.resultData.error;console.log('RECOVERY_UNCONFIRMED '+platform+' '+String(err?.message??rc?.status??'unknown').replace(/https?:\/\/\S+/g,'[URL]').slice(0,200));}
   done=true;break;
  }
  if(!done){console.log('RECOVERY_UNCERTAIN '+platform+' no terminal receipt; no retry');break;}
 }
 // Independently inspect recorded outcomes from the exact child runs. No raw credential or content dump.
 const list=await api('/executions?workflowId='+childId+'&limit=20');
 for(const e of list.data){const x=await api('/executions/'+e.id+'?includeData=true');const d=x.data.resultData.runData;const gd=d['Recovery direct duplicate guard']?.at(-1)?.data?.main?.[0]?.[0]?.json;const out=d['Photo outcome ledger']?.at(-1)?.data?.main?.[0]?.[0]?.json;const wrote=Boolean(d['Photo record outcome']?.at(-1)?.data?.main);if(gd)console.log('DIRECT_META_CLEAR '+gd.platform);if(out?.ledger)console.log('LEDGER_RESULT '+out.ledger.platform+' '+out.ledger.status+' '+out.ledger.remote_id+' '+wrote);}
}finally{
 try{if(wrapperId){await dispose(wrapperId);console.log('Temporary recovery wrapper removed');}}finally{try{if(childId){await dispose(childId);console.log('Temporary internal publisher removed');}}finally{if(creds){await api('/credentials/'+creds,'DELETE');console.log('Temporary header credential removed');}}}
}
const p=await api('/workflows/'+parentId),s=await api('/workflows/'+sharedId);
assert.equal(p.activeVersionId,originalParent.activeVersionId);assert.equal(s.activeVersionId,originalShared.activeVersionId);assert.ok(isDeepStrictEqual(snap(p),snap(originalParent)));assert.ok(isDeepStrictEqual(snap(s),snap(originalShared)));
console.log('Original parent and shared graphs unchanged; total confirmed '+results.length);
if(results.length!==2)throw Error('Not all platforms confirmed; no retries authorized');
