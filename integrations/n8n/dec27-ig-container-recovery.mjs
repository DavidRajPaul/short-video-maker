import {randomUUID,randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
const base='https://meetdavidraj7.n8n-wsk.com', workflowId='TCMiKoaj2xkNvK1L', version='b1deae2b-d7d5-45d9-85c2-df3830f39015', execId='2789', container='18125618369080990', account='17841432429680254', date='2026-12-27', yt='dVX5l88pkiQ', title='The Hospital Waiting Room';
const key=process.env.N8N_API_KEY;assert.ok(key);assert.equal(new Date(Date.now()+19800000).toISOString().slice(0,10),date);const expiry=Date.now()+8*60000;
async function api(path,method='GET',body){const r=await fetch(base+'/api/v1'+path,{method,headers:{'X-N8N-API-KEY':key,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(method+' n8n HTTP '+r.status);const t=await r.text();return t?JSON.parse(t):{};}
const snap=({name,nodes,connections,settings})=>({name,nodes,connections,settings}), sleep=ms=>new Promise(r=>setTimeout(r,ms));
const orig=await api('/workflows/'+workflowId), execution=await api('/executions/'+execId+'?includeData=true');
assert.equal(orig.activeVersionId,version);assert.equal(execution.workflowId,workflowId);assert.equal(execution.data.resultData.lastNodeExecuted,'IG Store Result');
const run=execution.data.resultData.runData, first=n=>run[n].at(-1).data.main[0][0].json;
assert.equal(first('Upload a video').uploadId,yt);assert.equal(first('IG Create Container').id,container);assert.equal(first('IG Check Status').status_code,'FINISHED');
assert.equal(first('IG Publish').error.status,500);assert.ok(first('Prepare YouTube Data').title.includes(title));
assert.equal(first('FB Check Reel Status').status.publishing_phase.publish_status,'published');
const source=n=>{const node=orig.nodes.find(x=>x.name===n);assert.ok(node);return structuredClone(node);};
const settings=source('PUBLISHER SETTINGS - EDIT CLOUDINARY HERE'), pub=source('IG Publish'), create=source('IG Create Container');
assert.equal(pub.parameters.url,'https://graph.facebook.com/v25.0/'+account+'/media_publish');
assert.equal(create.parameters.url,'https://graph.facebook.com/v25.0/'+account+'/media');
const token=pub.parameters.queryParameters.parameters.find(x=>x.name==='access_token');assert.equal(token?.value,"={{$('PUBLISHER SETTINGS - EDIT CLOUDINARY HERE').first().json.publisherSettings.metaAccessToken}}");
const secret=randomBytes(32).toString('hex'),route='dec27-ig-original-container-'+randomUUID();let credential, temp;
const w={name:'TEMP Dec27 exact existing Instagram container recovery',nodes:[],connections:{},settings:{timezone:'Asia/Kolkata',executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}};
function add(name,type,typeVersion,parameters,extra={}){w.nodes.push({name,id:randomUUID(),type,typeVersion,position:[0,0],parameters,...extra});return name}
const code=(name,jsCode)=>add(name,'n8n-nodes-base.code',2,{mode:'runOnceForAllItems',jsCode});
const edge=node=>({node,type:'main',index:0});const link=(a,b)=>w.connections[a]={main:[[edge(b)]]};
const read=(name,url,fields,extras=[])=>add(name,'n8n-nodes-base.httpRequest',4.2,{method:'GET',url,sendQuery:true,queryParameters:{parameters:[structuredClone(token),{name:'fields',value:fields},...extras]},options:{timeout:25000}});
try{
 credential=(await api('/credentials','POST',{name:'TEMP Dec27 recovery header',type:'httpHeaderAuth',data:{name:'x-qa-secret',value:secret}})).id;
 const trigger=add('Single private trigger','n8n-nodes-base.webhook',2.1,{httpMethod:'POST',path:route,authentication:'headerAuth',responseMode:'onReceived',options:{}},{webhookId:randomUUID(),credentials:{httpHeaderAuth:{id:credential}}});
 settings.id=randomUUID();settings.position=[200,0];w.nodes.push(settings);link(trigger,settings.name);
 const check=read('Read original container','https://graph.facebook.com/v25.0/'+container,'id,status_code,status');link(settings.name,check);
 const list=read('Read recent IG account media','https://graph.facebook.com/v25.0/'+account+'/media','id,caption,timestamp,permalink,media_type',[{name:'limit',value:'50'}]);link(check,list);
 const gate=code('Guard original container and duplicate check',`
const c=$('Read original container').first().json;const out=$input.first().json;
if(Date.now()>${expiry}||new Date(Date.now()+19800000).toISOString().slice(0,10)!=='${date}'||String(c.id)!=='${container}')throw Error('Expired or wrong container');
if(!Array.isArray(out.data))throw Error('Missing recent media list');
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const start=Date.parse('2026-12-27T01:30:00Z');const recent=out.data.filter(x=>Date.parse(x.timestamp)>=start);
const matches=recent.filter(x=>norm(x.caption).includes('hospital waiting room')||norm(x.caption).includes('give us patience while we wait'));
if(matches.length===1&&/^https:\\/\\/(www\\.)?instagram\\.com\\/(reel|p)\\//.test(matches[0].permalink)&&/^\\d+$/.test(matches[0].id))return [{json:{alreadyPublished:true,id:matches[0].id,permalink:matches[0].permalink,status:c.status_code}}];
if(matches.length||recent.length||out.paging?.next&&!out.data.some(x=>Date.parse(x.timestamp)<start))throw Error('Duplicate check ambiguous, hold');
if(c.status_code!=='FINISHED')throw Error('Original container not FINISHED; hold');
return [{json:{alreadyPublished:false,ig_creation_id:'${container}'}}];
`);link(list,gate);
 const iff=add('Already published?','n8n-nodes-base.if',2.2,{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},conditions:[{id:randomUUID(),leftValue:'={{$json.alreadyPublished}}',rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}}],combinator:'and'},options:{}});
 link(gate,iff);pub.id=randomUUID();pub.position=[1000,0];pub.retryOnFail=false;pub.continueOnFail=false;delete pub.onError;w.nodes.push(pub);const found=code('Existing receipt',"return [{json:{id:$json.id,permalink:$json.permalink,status:'already_published'}}];");w.connections[iff]={main:[[edge(found)],[edge(pub.name)]]};
 const confirm=code('Verify publish returned media ID',"if(!/^\\d+$/.test(String($json.id??'')))throw Error('Instagram publish response did not provide a media ID; uncertain, do not retry');return [{json:{id:String($json.id)}}];");link(pub.name,confirm);
 const receipt=read('Read confirmed public permalink','={{"https://graph.facebook.com/v25.0/"+$json.id}}','id,permalink,media_type,timestamp');link(confirm,receipt);
 temp=(await api('/workflows','POST',w)).id;await api('/workflows/'+temp+'/activate','POST');
 const response=await fetch(base+'/webhook/'+route,{method:'POST',headers:{'x-qa-secret':secret,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(20000)});if(response.status!==200)throw Error('Uncertain trigger, no retries');
 let done=false;
 for(let i=0;i<45;i++){await sleep(1500);const a=await api('/executions?workflowId='+temp+'&limit=5');const e=a.data.find(x=>!['new','running','waiting'].includes(x.status));if(!e)continue;done=true;
 const ex=await api('/executions/'+e.id+'?includeData=true'),d=ex.data.resultData,rd=d.runData??{};const get=n=>rd[n]?.at(-1)?.data?.main?.[0]?.[0]?.json;
 const c=get('Read original container'),g=get(gate),p=get('Read confirmed public permalink')??get(found);
 console.log(JSON.stringify({terminal:e.status,originalContainerStatus:c?.status_code??null,duplicateGuard:g?.alreadyPublished??null,publishAttempted:!!rd[pub.name],publishHttpStatus:get(pub.name)?.error?.status??null,last:d.lastNodeExecuted}));
 if(p&&/^\d+$/.test(p.id)&&/^https:\/\/(www\.)?instagram\.com\/(reel|p)\//.test(p.permalink)){console.log('VERIFIED_IG '+p.id+' '+p.permalink);break;}
 throw Error('No confirmed IG receipt; do not retry');
 }
 if(!done)throw Error('Uncertain outcome; do not retry');
}finally{try{if(temp){await api('/workflows/'+temp+'/deactivate','POST');await api('/workflows/'+temp,'DELETE');console.log('Temporary workflow retired');}}finally{if(credential){await api('/credentials/'+credential,'DELETE');console.log('Temporary credential retired');}}}
const live=await api('/workflows/'+workflowId);assert.equal(live.activeVersionId,orig.activeVersionId);assert.ok(isDeepStrictEqual(snap(live),snap(orig)));console.log('Original daily workflow unchanged');
