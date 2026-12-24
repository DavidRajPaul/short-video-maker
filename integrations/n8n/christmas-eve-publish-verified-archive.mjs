
import {randomUUID,createHash} from 'node:crypto';
const HOST='https://meetdavidraj7.n8n-wsk.com',API=HOST+'/api/v1',KEY=process.env.N8N_API_KEY;
const CHILD='UyXSFUjWdkjuqK1p',QUIZ='nB10Ub0ZIxCe5gHI';
if(!KEY)throw Error('Missing n8n credential');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(path,method='GET',body){const res=await fetch(API+path,{method,headers:{'X-N8N-API-KEY':KEY,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(45000)});if(!res.ok)throw Error(method+' n8n HTTP '+res.status);const t=await res.text();return t?JSON.parse(t):{}}
const VIDEO=process.env.APPROVED_VIDEO_URL;if(!VIDEO||!/^https:\/\/ik\.imagekit\.io\/[^\s?#]+\.mp4(?:\?tr=orig-true)?$/.test(VIDEO))throw Error('Missing verified ImageKit MP4');const remote=await fetch(VIDEO,{signal:AbortSignal.timeout(30000)});if(!remote.ok)throw Error('Archive not reachable HTTP '+remote.status);const remoteBytes=Buffer.from(await remote.arrayBuffer());if(remoteBytes.length!==3047339||createHash('sha256').update(remoteBytes).digest('hex')!=='dfe6b49503759c02b7c2c86260ed006867bdefe16e1115cc4af45f0feb96b936')throw Error('Verified archive checksum mismatch');console.log('Approved archive SHA256 verified');
const [shared,quiz]=await Promise.all([api('/workflows/'+CHILD),api('/workflows/'+QUIZ)]);
if(!shared.active||!shared.activeVersionId||!quiz.active)throw Error('Existing live shared publisher or archive source unavailable');
const find=(w,n)=>{const x=w.nodes.find(x=>x.name===n);if(!x)throw Error('Expected source node missing: '+n);return x};
const ledger=find(shared,'Read Publication Attempts'),google=ledger.credentials?.googleSheetsOAuth2Api,doc=ledger.parameters.documentId?.value;
if(!google?.id||!/^[A-Za-z0-9_-]{25,}$/.test(doc))throw Error('Private queue credential unavailable');
const archiveSrc=find(quiz,'Quiz Archive MP4 to ImageKit');
if(!archiveSrc.credentials?.httpBasicAuth?.id||!String(archiveSrc.parameters.url).includes('upload.imagekit.io'))throw Error('Existing verified archive credential missing');
const nodes=[],connections={},path='one-time-christmas-eve-'+randomUUID(), challenge=randomUUID();
const add=(name,type,parameters,extra={})=>{nodes.push({name,id:randomUUID(),type,typeVersion:type.endsWith('webhook')?2.1:type.endsWith('code')?2:type.endsWith('executeWorkflow')?1.3:4.2,position:[nodes.length*260,0],parameters,...extra});return name};
const link=(a,b)=>{(connections[a]??={main:[[]]}).main[0].push({node:b,type:'main',index:0})};
const code=(n,jsCode)=>add(n,'n8n-nodes-base.code',{mode:'runOnceForAllItems',jsCode});
const cred={credentials:{googleSheetsOAuth2Api:google}};
const one=add('One-time owner-authorized trigger','n8n-nodes-base.webhook',{httpMethod:'POST',path,responseMode:'onReceived',options:{}},{webhookId:randomUUID()});
const guard=code('Check one-time request','if($input.first().json.body?.challenge!=='+JSON.stringify(challenge)+')throw Error("Unauthorized trigger");return [{json:{authorized:true}}];');link(one,guard);
const rq=add('Read approved private queue','n8n-nodes-base.httpRequest',{method:'GET',url:'https://sheets.googleapis.com/v4/spreadsheets/'+doc+'/values/Manual_Video_Publish_Queue!A2:L2?valueRenderOption=UNFORMATTED_VALUE',authentication:'predefinedCredentialType',nodeCredentialType:'googleSheetsOAuth2Api',options:{timeout:60000}},cred);link(guard,rq);
const prepared=code('Approved exact video',"const r=$input.first().json.values?.[0];if(!r||r.length!==12||r[0]!=='christmas-eve-imperfect-2026-12-24'||r[1]!=='APPROVED'||r[6]!=='dfe6b49503759c02b7c2c86260ed006867bdefe16e1115cc4af45f0feb96b936'||Number(r[5])!==3047339||Number(r[4])!==137||!/^[A-Za-z0-9_-]{20,}$/.test(String(r[2])))throw Error('Exact authorized queue row invalid');const [contentId,approval,asset,tab,rowCount,size,sha256,title,youtube,facebook,instagram,tags]=r;if(!title||!youtube||!facebook||!instagram)throw Error('Missing approved metadata');return [{json:{contentId,asset,tab,rowCount:Number(rowCount),size:Number(size),sha256,title,youtube,facebook,instagram,tags:String(tags).split(',').map(x=>x.trim()).filter(Boolean)}}];");link(rq,prepared);
const verified=code('Verify archived exact bytes','return [{json:{videoUrl:'+JSON.stringify(VIDEO)+',verified:true,contentId:"christmas-eve-imperfect-2026-12-24"}}];');link(prepared,verified);
function prep(mode,caption,n){return code(n,'const r=$("Approved exact video").first().json,a=$("Verify archived exact bytes").first().json;if(!a.verified)throw Error("Missing archive checksum");return [{json:{publisherInput:{contentId:r.contentId,contentType:"christmas_eve_reflection",videoUrl:a.videoUrl,title:r.title,description:r['+JSON.stringify(caption)+'],tags:r.tags,mode:'+JSON.stringify(mode)+'}}}];')}
function call(n,quiet=false){return add(n,'n8n-nodes-base.executeWorkflow',{source:'database',workflowId:{__rl:true,value:CHILD,mode:'id'},mode:'once',options:{waitForSubWorkflow:true}},quiet?{onError:'continueRegularOutput'}:{})}
const val=prep('validateOnly','youtube','Build validation input'),validate=call('Validate shared publisher');link(verified,val);link(val,validate);
const pass=code('Require safe validation','const r=$input.first().json;if(r.status!=="validated_only"||r.publicPublishingEnabled!==false)throw Error("Shared publisher validation failed");return [{json:{approved:true}}];');link(validate,pass);
for(const [plat,mode] of [['youtube','publishYouTube'],['facebook','publishFacebook'],['instagram','publishInstagram']]){
 const build=prep(mode,plat,'Build '+plat+' request'),exec=call('Call existing shared publisher '+plat,true);link(pass,build);link(build,exec);
 const check=code('Receipt '+plat,'const r=$input.first().json;return [{json:{platform:'+JSON.stringify(plat)+',status:r.status??"uncertain",remoteId:String(r.remoteId??""),remoteUrl:String(r.remoteUrl??"")}}];');link(exec,check);
}
let id, finished=false;
try{
 id=(await api('/workflows','POST',{name:'TEMP Christmas Eve publish verified archive',nodes,connections,settings:{executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}})).id;
 await api('/workflows/'+id+'/activate','POST');console.log('One-time publisher active; no production workflow modifications');
 let sent=false;
 for(let i=0;i<10;i++){await sleep(2000);const r=await fetch(HOST+'/webhook/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({challenge}),signal:AbortSignal.timeout(20000)});if(r.ok){sent=true;break;}if(r.status!==404)throw Error('Trigger rejected HTTP '+r.status)}
 if(!sent)throw Error('Temporary trigger unavailable');
 for(let i=0;i<100;i++){await sleep(4000);let ex;try{ex=(await api('/executions?workflowId='+id+'&limit=1')).data?.[0]}catch(e){console.log('Transient status check error; not resubmitting');continue;}if(!ex||!['success','error','crashed','canceled'].includes(ex.status))continue;finished=true;console.log('ONE-TIME PUBLISH EXECUTION',JSON.stringify({status:ex.status,executionId:ex.id}));if(ex.status!=='success'){const x=await api('/executions/'+ex.id+'?includeData=true');const d=x.data?.resultData;const node=d?.error?.node?.name??d?.lastNodeExecuted??'unknown';console.log('Stopped at node',String(node).replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,100));throw Error('Publication stopped; inspect ledger before any retry')};break;}
 if(!finished)throw Error('Publication still unconfirmed; do not retry; check n8n execution and ledger');
}finally{
 if(id){try{await api('/workflows/'+id+'/deactivate','POST')}catch{};if(finished){await api('/workflows/'+id,'DELETE');console.log('Temporary one-time workflow removed')}else{console.log('Temporary trigger deactivated; workflow retained for reconciliation',id)}}
}
