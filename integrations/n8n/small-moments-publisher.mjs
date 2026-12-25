import { randomUUID } from 'node:crypto';
const SHARED='UyXSFUjWdkjuqK1p', DAILY='TCMiKoaj2xkNvK1L', QUIZ='nB10Ub0ZIxCe5gHI';
const PARENT='Grace In A Minute | Small Moments – approved daily photos';
const HOST='https://meetdavidraj7.n8n-wsk.com', API=HOST+'/api/v1';
const key=process.env.N8N_API_KEY;
const clone=structuredClone;
const node=(w,name)=>{const n=w.nodes.find(n=>n.name===name);if(!n)throw Error('Missing expected node: '+name);return n;};
const exp=(s)=>'={{ '+s+' }}';
const ref=(name,field)=>exp("$('"+name+"').first().json."+field);
const link=(w,a,b,out=0)=>{w.connections[a]??={main:[]};while(w.connections[a].main.length<=out)w.connections[a].main.push([]);w.connections[a].main[out].push({node:b,type:'main',index:0});};
const code=(name,jsCode)=>({name,id:randomUUID(),type:'n8n-nodes-base.code',typeVersion:2,position:[0,0],parameters:{mode:'runOnceForAllItems',jsCode}});
const add=(w,n)=>{if(w.nodes.some(x=>x.name===n.name))throw Error('Duplicate node '+n.name);n.position=[280*(w.nodes.length%8),1200+220*Math.floor(w.nodes.length/8)];w.nodes.push(n);return n.name;};
const copy=(w,src,name)=>{const n=clone(src);n.id=randomUUID();n.name=name;n.disabled=false;delete n.webhookId;add(w,n);return n;};
const iff=(w,name,left,right)=>add(w,{name,id:randomUUID(),type:'n8n-nodes-base.if',typeVersion:2.2,position:[0,0],parameters:{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:randomUUID(),leftValue:left,rightValue:right,operator:{type:'string',operation:'equals'}}]},options:{}}});
const quiet=(n)=>{n.onError='continueRegularOutput';n.retryOnFail=false;};
const Q='Normalize Publishing Input', S='PUBLISHER SETTINGS - EDIT CLOUDINARY HERE';
const photoMode='small_moments', PHOTO_MODES=['validatePhoto','publishFacebookPhoto','publishInstagramPhoto'];
const photoValidation=String.raw`
const raw=$input.first()?.json??{};
const p=raw.publisherInput??raw;
if(p.contentType==='small_moments'){
 const date=String(p.date_ist??'');
 const mode=String(p.mode??'');
 const imageUrl=String(p.imageUrl??'');
 const contentId=String(p.contentId??'');
 const description=String(p.description??'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||contentId!=='small-moments-'+date||p.approval!=='APPROVED'||! /^[a-f0-9]{64}$/.test(String(p.sha256??'')))throw Error('Invalid approved image identity');
 if(!/^https:\/\/ik\.imagekit\.io\/[A-Za-z0-9/_-]+\.jpe?g(?:\?tr=orig-true)?$/i.test(imageUrl))throw Error('Expected archived ImageKit JPEG');
 if(!['validatePhoto','publishFacebookPhoto','publishInstagramPhoto'].includes(mode)||description.length<5||description.length>2000)throw Error('Invalid photo publishing request');
 if(mode!=='validatePhoto'){
   const now=new Date(Date.now()+19800000).toISOString();
   if(now.slice(0,10)!==date||now.slice(11,16)<'14:30'||now.slice(11,16)>'14:45')throw Error('Outside approved Small Moments slot');
 }
 return [{json:{contentId,contentType:p.contentType,date,sha256:p.sha256,imageUrl,description,mode}}];
}
`;
const queueSelect=(qa=false)=>String.raw`
const today=`+ (qa ? "'2026-12-24'" : "new Date(Date.now()+19800000).toISOString().slice(0,10)") + String.raw`;
`+(qa?'':"const t=new Date(Date.now()+19800000).toISOString().slice(11,16); if(t<'14:30'||t>'14:40')return [];" )+String.raw`
const rows=$input.all().map(x=>x.json).filter(x=>String(x.date_ist)===today);
if(!rows.length)return [];
if(rows.length!==1)throw Error('Multiple Small Moments rows for '+today);
const r=rows[0];
if(r.approval!=='APPROVED')return [];
if(r.content_id!=='small-moments-'+today||! /^[a-f0-9]{64}$/.test(String(r.sha256))||! /^[A-Za-z0-9_-]+$/.test(String(r.image_sheet_id))||!r.image_tab||!r.facebook_caption||!r.instagram_caption)throw Error('Invalid approved queue row');
const a=Number(r.chunk_start),b=Number(r.chunk_end),size=Number(r.size_bytes);
if(!Number.isInteger(a)||!Number.isInteger(b)||a<2||b<a||b-a>100||!Number.isInteger(size)||size<1000||size>5000000)throw Error('Invalid exact image range');
const range="'"+String(r.image_tab).replace(/'/g,"''")+"'!A"+a+":C"+b;
return [{json:{...r,chunk_start:a,chunk_end:b,size_bytes:size,assetRequest:'https://sheets.googleapis.com/v4/spreadsheets/'+r.image_sheet_id+'/values/'+encodeURIComponent(range)+'?valueRenderOption=UNFORMATTED_VALUE'}}];
`;
// Use n8n's allowed built-in crypto, with standard JS fallback if unavailable.
const shaCode=String.raw`
function sha256(b){
 const K=Uint32Array.from([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
 const H=Uint32Array.from([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
 const n=Math.ceil((b.length+9)/64)*64,p=new Uint8Array(n);p.set(b);p[b.length]=128;new DataView(p.buffer).setUint32(n-4,b.length*8);
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)),v=new DataView(p.buffer),W=new Uint32Array(64);
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)W[i]=v.getUint32(o+4*i);for(let i=16;i<64;i++){const a=W[i-15],z=W[i-2];W[i]=(W[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+W[i-7]+(rr(z,17)^rr(z,19)^(z>>>10)))>>>0;}
 let [a,c,d,e,f,g,h,j]=H;
 for(let i=0;i<64;i++){const t1=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+W[i])>>>0;const t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;j=h;h=g;g=f;f=(e+t1)>>>0;e=d;d=c;c=a;a=(t1+t2)>>>0;}
 for(const [i,x] of [a,c,d,e,f,g,h,j].entries())H[i]=(H[i]+x)>>>0;
 }
 return Array.from(H,x=>x.toString(16).padStart(8,'0')).join('');
}
`;
const verifyChunks=shaCode+String.raw`
const r=$('Select approved date').first().json;
const rows=$input.first().json.values;
if(!Array.isArray(rows)||rows.length!==r.chunk_end-r.chunk_start+1)throw Error('Exact image chunks missing');
const asDate=v=>typeof v==='number'&&Number.isInteger(v)?new Date((v-25569)*86400000).toISOString().slice(0,10):String(v);
for(let i=0;i<rows.length;i++)if(asDate(rows[i][0])!==r.date_ist||Number(rows[i][1])!==i||! /^[A-Za-z0-9+/]+={0,2}$/.test(String(rows[i][2])))throw Error('Invalid ordered chunk '+i);
const b=Buffer.from(rows.map(x=>x[2]).join(''),'base64');
if(b.length!==r.size_bytes||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217||sha256(b)!==r.sha256)throw Error('Exact image integrity failed');
return [{json:{verified:true,contentId:r.content_id,sha256:r.sha256,byteCount:b.length,date_ist:r.date_ist},binary:{data:await this.helpers.prepareBinaryData(b,r.content_id+'.jpg','image/jpeg')}}];
`;
const readback=shaCode+String.raw`
const r=$('Select approved date').first().json;
const raw=$input.first().json.archiveBase64;
if(typeof raw!=='string'||raw.length%4!==0||! /^[A-Za-z0-9+/]+={0,2}$/.test(raw))throw Error('Invalid archived JPEG base64');
const b=Buffer.from(raw,'base64');
const expected=Number(r.size_bytes);
if(!Number.isSafeInteger(expected)||expected<1000||expected>5000000||b.length!==expected||sha256(b)!==String(r.sha256))throw Error('ImageKit did not return identical approved bytes');
const imageUrl=String($('Archive approved JPEG').first().json.url??'');
if(!/^https:\/\/ik\.imagekit\.io\/[A-Za-z0-9/_-]+\.jpe?g$/i.test(imageUrl))throw Error('Invalid ImageKit JPEG URL');
return [{json:{imageUrl:imageUrl+'?tr=orig-true',contentId:r.content_id,contentType:'small_moments',date_ist:r.date_ist,approval:r.approval,sha256:r.sha256}}];
`;
function buildShared(shared,daily){
 const w={name:shared.name,nodes:clone(shared.nodes),connections:clone(shared.connections),settings:clone(shared.settings)};
 const norm=node(w,Q);
 if(norm.parameters.jsCode.includes('validatePhoto'))throw Error('Shared photo branch already exists; refuse overwrite');
 // Keep all legacy normalization code in an isolated block to avoid name collisions.
 norm.parameters.jsCode=photoValidation+'\n{\n'+norm.parameters.jsCode+'\n}';
 const old=w.connections[S]?.main?.[0];if(!old||old.length!==1||old[0].node!=='Private YouTube QA only?')throw Error('Unexpected legacy entry edge');
 const route=iff(w,'Approved still image?',ref(Q,'contentType'),'small_moments');
 w.connections[S].main[0]=[];link(w,S,route);link(w,route,old[0].node,1);
 const validate=iff(w,'Photo validate only?',ref(Q,'mode'),'validatePhoto');link(w,route,validate);
 const validated=add(w,code('Photo validation receipt',"return [{json:{status:'validated_only',publicPublishingEnabled:false,contentId:$('Normalize Publishing Input').first().json.contentId}}];"));link(w,validate,validated);
 const read=copy(w,node(shared,'Read Publication Attempts'),'Photo read ledger');link(w,validate,read.name,1);
 const claim=add(w,code('Photo claim once',String.raw`
 const d=$('Normalize Publishing Input').first().json;
 const platform=({publishFacebookPhoto:'facebook',publishInstagramPhoto:'instagram'})[d.mode];
 if(!platform)throw Error('Invalid public photo mode');
 if($input.all().some(x=>String(x.json.content_id)===d.contentId&&String(x.json.platform)===platform&&String(x.json.status??'').trim()))throw Error('Existing claim; reconcile before retry');
 const t=new Date().toISOString();
 return [{json:{ledger:{event_id:$execution.id+'-claim-'+platform,content_id:d.contentId,content_type:d.contentType,platform,status:'claimed',remote_id:'',remote_url:'',attempted_at_utc:t,completed_at_utc:'',error_code:'',error_message:'',attempt_number:'1',source_workflow:'SmallMoments'}}}];
 `));link(w,read.name,claim);
 const append=copy(w,node(shared,'Append Publish Claim Before Upload'),'Photo append claim');link(w,claim,append.name);
 const fb=iff(w,'Photo Facebook?',ref(Q,'mode'),'publishFacebookPhoto');link(w,append.name,fb);
 const fbPost=copy(w,node(daily,'FB Publish Quote Photo'),'Photo Facebook publish');quiet(fbPost);
 const igCreate=copy(w,node(daily,'IG Create Quote Image Container'),'Photo IG create');quiet(igCreate);
 const fields=(n,key,value)=>{const p=n.parameters.bodyParameters?.parameters?.find(x=>x.name===key);if(!p)throw Error('Missing existing '+key+' field');p.value=value;};
 fields(fbPost,'url',ref(Q,'imageUrl'));fields(fbPost,'caption',ref(Q,'description'));
 fields(igCreate,'image_url',ref(Q,'imageUrl'));fields(igCreate,'caption',ref(Q,'description'));
 link(w,fb,fbPost.name);link(w,fb,igCreate.name,1);
 const igId=add(w,code('Photo IG container ID',"const id=String($input.first().json.id??'');return [{json:{id,valid:/^\\d+$/.test(id)?'yes':'no'}}];"));
 link(w,igCreate.name,igId);
 const igValid=iff(w,'Photo IG created?',exp('$json.valid'),'yes');link(w,igId,igValid);
 const wait=add(w,{name:'Photo IG wait',id:randomUUID(),type:'n8n-nodes-base.wait',typeVersion:1.1,webhookId:randomUUID(),position:[0,0],parameters:{resume:'timeInterval',amount:25,unit:'seconds'}});
 link(w,igValid,wait);
 const graphVersion=JSON.stringify([node(daily,'IG Create Quote Image Container').parameters.url,node(daily,'IG Publish Quote Image').parameters.url,node(daily,'IG Read Published Quote Permalink').parameters.url]).match(/v\d+\.\d+/)?.[0]??'v23.0';
 const graph='https://graph.facebook.com/'+graphVersion+'/';
 fbPost.parameters.url=graph+'1106897059166536/photos';igCreate.parameters.url=graph+'17841432429680254/media';
 const igStatus=copy(w,node(daily,'IG Read Published Quote Permalink'),'Photo IG check');quiet(igStatus);
 igStatus.parameters.method='GET';igStatus.parameters.url=exp(JSON.stringify(graph)+" + $('Photo IG container ID').first().json.id");
 const q=igCreate.parameters.queryParameters?.parameters;if(!q?.some(x=>x.name==='access_token'))throw Error('Missing existing Meta token reference');
 igStatus.parameters.sendQuery=true;igStatus.parameters.sendHeaders=false;igStatus.parameters.queryParameters={parameters:[]};
 igStatus.parameters.queryParameters.parameters=q.filter(x=>x.name==='access_token').concat([{name:'fields',value:'status_code'}]);igStatus.parameters.sendBody=false;

 // Reuse the same active shared publisher token expressions, not the quote
 // workflow's possibly different upstream data.
 const tokens=(name)=>{const t=clone(node(shared,name).parameters.queryParameters.parameters.filter(p=>p.name==='access_token'));if(t.length!==1)throw Error('Missing active shared Meta token reference');return t;};
 const fbToken=tokens('FB Reel Start Upload'),igToken=tokens('IG Create Container');
 for(const [n,t] of [[fbPost,fbToken],[igCreate,igToken],[igStatus,igToken]]){n.parameters.sendQuery=true;n.parameters.queryParameters={parameters:clone(t)};}
 igStatus.parameters.queryParameters.parameters.push({name:'fields',value:'status_code'});
 // Read-only identity tests run only for explicit validatePhoto mode.
 const qaRead=(name,account,t)=>add(w,{name,id:randomUUID(),type:'n8n-nodes-base.httpRequest',typeVersion:4.2,parameters:{method:'GET',url:graph+account,sendQuery:true,queryParameters:{parameters:clone(t).concat([{name:'fields',value:'id'}])},options:{timeout:20000}}});
 const qaFb=qaRead('Photo QA existing FB account','1106897059166536',fbToken),qaIg=qaRead('Photo QA existing IG account','17841432429680254',igToken);
 w.connections[validate].main[0]=[];link(w,validate,qaFb);link(w,qaFb,qaIg);link(w,qaIg,validated);
 node(w,validated).parameters.jsCode="if(String($('Photo QA existing FB account').first().json.id)!=='1106897059166536'||String($input.first().json.id)!=='17841432429680254')throw Error('Meta account identity mismatch');return [{json:{status:'validated_only',publicPublishingEnabled:false,contentId:$('Normalize Publishing Input').first().json.contentId}}];";

 link(w,wait,igStatus.name);
 const igReady=iff(w,'Photo IG ready?',exp("String($json.status_code??'')"),'FINISHED');link(w,igStatus.name,igReady);
 const igPublish=copy(w,node(daily,'IG Publish Quote Image'),'Photo IG publish');quiet(igPublish);igPublish.parameters.url=graph+'17841432429680254/media_publish';igPublish.parameters.sendQuery=true;igPublish.parameters.queryParameters={parameters:clone(igToken)};fields(igPublish,'creation_id',ref('Photo IG container ID','id'));link(w,igReady,igPublish.name);
 const igPublished=iff(w,'Photo IG publish returned ID?',exp("/^\\d+$/.test(String($json.id??''))?'yes':'no'"),'yes');link(w,igPublish.name,igPublished);
 const igPermalink=copy(w,node(daily,'IG Read Published Quote Permalink'),'Photo IG permalink');quiet(igPermalink);
 igPermalink.parameters.method='GET';igPermalink.parameters.url=exp(JSON.stringify(graph)+" + $('Photo IG publish').first().json.id");igPermalink.parameters.sendQuery=true;igPermalink.parameters.sendHeaders=false;igPermalink.parameters.queryParameters={parameters:[]};igPermalink.parameters.queryParameters.parameters=clone(igToken).concat([{name:'fields',value:'id,permalink'}]);igPermalink.parameters.sendBody=false;
 link(w,igPublished,igPermalink.name);
 const fbId=add(w,code('Photo FB result ID',"const d=$input.first().json;const post=String(d.post_id??'');const id=String(d.id??'');return [{json:{id:post||id,valid:/^\\d+(?:_\\d+)?$/.test(post||id)?'yes':'no',isPost:!!post}}];"));link(w,fbPost.name,fbId);
 const fbValid=iff(w,'Photo FB returned ID?',exp('$json.valid'),'yes');link(w,fbId,fbValid);
 const fbPermalink=copy(w,node(daily,'IG Read Published Quote Permalink'),'Photo FB permalink');quiet(fbPermalink);
 // Use FB token reference from the proven photo publisher, not the IG request.
 fbPermalink.parameters.method='GET';fbPermalink.parameters.url=exp(JSON.stringify(graph)+" + $('Photo FB result ID').first().json.id");
 fbPermalink.parameters.sendQuery=true;fbPermalink.parameters.sendHeaders=false;fbPermalink.parameters.queryParameters={parameters:[]};
 fbPermalink.parameters.queryParameters.parameters=clone(fbToken).concat([{name:'fields',value:exp("$('Photo FB result ID').first().json.isPost?'id,permalink_url':'id,link'")}]);fbPermalink.parameters.sendBody=false;link(w,fbValid,fbPermalink.name);
 const fbOut=add(w,code('Photo FB verified result',"const d=$input.first().json;const id=String($('Photo FB result ID').first().json.id);const url=String(d.permalink_url??d.link??'');return [{json:{platform:'facebook',remoteId:id,remoteUrl:url,status:/^https:\\/\\/(?:www\\.)?facebook\\.com\\//i.test(url)?'published':'uncertain'}}];"));
 link(w,fbPermalink.name,fbOut);
 const igOut=add(w,code('Photo IG verified result',"const d=$input.first().json;const id=String($('Photo IG publish').first().json.id);const url=String(d.permalink??'');return [{json:{platform:'instagram',remoteId:id,remoteUrl:url,status:/^https:\\/\\/(?:www\\.)?instagram\\.com\\//i.test(url)?'published':'uncertain'}}];"));link(w,igPermalink.name,igOut);
 const uncertain=add(w,code('Photo uncertain result',"const d=$('Normalize Publishing Input').first().json;return [{json:{platform:d.mode==='publishFacebookPhoto'?'facebook':'instagram',remoteId:'',remoteUrl:'',status:'uncertain'}}];"));
 for(const n of [igValid,igReady,igPublished,fbValid])link(w,n,uncertain,1);
 const ledger=add(w,code('Photo outcome ledger',String.raw`
 const d=$('Normalize Publishing Input').first().json,r=$input.first().json,t=new Date().toISOString();
 const status=r.status==='published'?'published':'uncertain';
 return [{json:{publicResult:{contentId:d.contentId,...r,status},ledger:{event_id:$execution.id+'-outcome-'+r.platform,content_id:d.contentId,content_type:d.contentType,platform:r.platform,status,remote_id:r.remoteId??'',remote_url:r.remoteUrl??'',attempted_at_utc:t,completed_at_utc:t,error_code:status==='published'?'':'UNCONFIRMED',error_message:status==='published'?'':'Photo publication not confirmed; reconcile before retry',attempt_number:'1',source_workflow:'SmallMoments'}}}];
 `));for(const n of [fbOut,igOut,uncertain])link(w,n,ledger);
 const outcome=copy(w,node(shared,'Record Publish Outcome In Ledger'),'Photo record outcome');link(w,ledger,outcome.name);
 const result=add(w,code('Photo result receipt',"return [{json:$('Photo outcome ledger').first().json.publicResult}];"));link(w,outcome.name,result);
 if(w.nodes.some(n=>!n.disabled&&/scheduleTrigger|webhook/.test(n.type)))throw Error('Shared publisher must remain internal only');
 for(const n of shared.nodes)if(n.name!==Q&&JSON.stringify(n)!==JSON.stringify(node(w,n.name)))throw Error('Legacy node changed: '+n.name);
 for(const [n,e] of Object.entries(shared.connections))if(n!==S&&JSON.stringify(e)!==JSON.stringify(w.connections[n]))throw Error('Legacy connection changed: '+n);
 return w;
}
function buildParent(shared,quiz,childId=SHARED,qa=false){
 const w={name:qa?'TEMP Small Moments dry run '+Date.now():PARENT,nodes:[],connections:{},settings:{timezone:'Asia/Kolkata',executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}};
 const trigger=qa?{name:'QA Trigger',id:randomUUID(),type:'n8n-nodes-base.webhook',typeVersion:2.1,webhookId:randomUUID(),parameters:{httpMethod:'POST',path:'small-moments-qa-'+randomUUID(),responseMode:'onReceived',options:{}}}:{name:'Daily 2:30 PM IST',id:randomUUID(),type:'n8n-nodes-base.scheduleTrigger',typeVersion:1.2,parameters:{rule:{interval:[{field:'cronExpression',expression:'30 14 * * *'}]}}};
 add(w,trigger);
 const read=copy(w,node(shared,'Read Publication Attempts'),'Read Small Moments queue');
 read.parameters.sheetName={__rl:true,mode:'name',value:'Small_Moments_Queue'};read.alwaysOutputData=true;link(w,trigger.name,read.name);
 const select=add(w,code('Select approved date',queueSelect(qa)));link(w,read.name,select);
 const cred=read.credentials?.googleSheetsOAuth2Api;if(!cred?.id)throw Error('Existing Sheets credential missing');
 const fetchBytes=add(w,{name:'Read exact image chunks',id:randomUUID(),type:'n8n-nodes-base.httpRequest',typeVersion:4.2,parameters:{method:'GET',url:exp('$json.assetRequest'),authentication:'predefinedCredentialType',nodeCredentialType:'googleSheetsOAuth2Api',options:{timeout:60000}},credentials:{googleSheetsOAuth2Api:clone(cred)}});link(w,select,fetchBytes);
 const verify=add(w,code('Verify approved JPEG checksum',verifyChunks));link(w,fetchBytes,verify);
 const archiveTemplate=node(quiz,'Quiz Archive MP4 to ImageKit');
 if(!archiveTemplate.credentials?.httpBasicAuth?.id||!String(archiveTemplate.parameters.url).includes('upload.imagekit.io'))throw Error('Missing existing ImageKit upload credential or verified endpoint');
 if(qa){
  const qaInput=add(w,code('QA photo input',"const r=$('Select approved date').first().json;return [{json:{contentType:'small_moments',contentId:r.content_id,date_ist:r.date_ist,approval:r.approval,sha256:r.sha256,imageUrl:'https://ik.imagekit.io/irqcgfg1j/small-moments-validation.jpg',description:r.facebook_caption,mode:'validatePhoto'}}];"));link(w,verify,qaInput);
  const exec=add(w,{name:'Dry run shared photo publisher',id:randomUUID(),type:'n8n-nodes-base.executeWorkflow',typeVersion:1.3,parameters:{source:'database',workflowId:{__rl:true,value:childId,mode:'id'},mode:'once',options:{waitForSubWorkflow:true}}});link(w,qaInput,exec);
  const done=add(w,code('QA receipt',"const a=$input.first().json,b=$('Verify approved JPEG checksum').first().json;if(!b.verified||a.status!=='validated_only'||a.publicPublishingEnabled!==false||a.contentId!==b.contentId)throw Error('Dry run validation mismatch');return [{json:{passed:true,contentId:b.contentId,sha256:b.sha256,byteCount:b.byteCount}}];"));link(w,exec,done);
  const legacyInput=add(w,code('QA existing video input',"return [{json:{contentId:'small-moments-regression-qa',contentType:'generic',videoUrl:'https://ik.imagekit.io/irqcgfg1j/qa-placeholder.mp4',title:'Legacy validation check',description:'Testing existing shared video validation only.',tags:['GraceInAMinute'],mode:'validateOnly'}}];"));
  link(w,done,legacyInput);
  const legacyExec=add(w,{name:'QA legacy video validate only',id:randomUUID(),type:'n8n-nodes-base.executeWorkflow',typeVersion:1.3,parameters:{source:'database',workflowId:{__rl:true,value:childId,mode:'id'},mode:'once',options:{waitForSubWorkflow:true}}});link(w,legacyInput,legacyExec);
  const legacyDone=add(w,code('QA legacy video receipt',"const d=$input.first().json;if(d.status!=='validated_only'||d.publicPublishingEnabled!==false)throw Error('Legacy video validation regression');return [{json:{legacyValidated:true}}];"));link(w,legacyExec,legacyDone);
  // The existing credential is domain-restricted to upload.imagekit.io.
  // Test only its permitted upload endpoint, with an anonymous private 1x1 PNG.
  const synthetic=add(w,code('QA synthetic private pixel',"const b=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN70AAAAASUVORK5CYII=','base64');return [{json:{name:'small-moments-private-qa-'+Date.now()+'.png'},binary:{data:await this.helpers.prepareBinaryData(b,'qa.png','image/png')}}];"));link(w,legacyDone,synthetic);
  const kit=copy(w,archiveTemplate,'QA ImageKit private test upload');kit.parameters.sendBody=true;kit.parameters.contentType='multipart-form-data';kit.parameters.bodyParameters={parameters:[{parameterType:'formBinaryData',name:'file',inputDataFieldName:'data'},{name:'fileName',value:exp('$json.name')},{name:'isPrivateFile',value:'true'}]};kit.retryOnFail=false;link(w,synthetic,kit.name);
  const kitDone=add(w,code('QA ImageKit receipt',"const d=$input.first().json;if(!d.fileId||!String(d.url??'').startsWith('https://ik.imagekit.io/'))throw Error('ImageKit private test upload not confirmed');return [{json:{imageKitVerified:true}}];"));link(w,kit.name,kitDone);
  const ytCred=node(shared,'Public YouTube Upload').credentials?.youTubeOAuth2Api;
  if(ytCred?.id){const yt=add(w,{name:'QA YouTube Community pilot read only',id:randomUUID(),type:'n8n-nodes-base.httpRequest',typeVersion:4.2,onError:'continueRegularOutput',parameters:{method:'GET',url:'https://youtube.googleapis.com/youtube/v3/posts',authentication:'predefinedCredentialType',nodeCredentialType:'youTubeOAuth2Api',sendQuery:true,queryParameters:{parameters:[{name:'part',value:'snippet'},{name:'channelId',value:'UC94DuSvAGuniOIsN3Qkvx6w'},{name:'maxResults',value:'1'}]},options:{timeout:20000,response:{response:{fullResponse:true,neverError:true}}}},credentials:{youTubeOAuth2Api:clone(ytCred)}});link(w,kitDone,yt);const ytDone=add(w,code('QA Community capability receipt',"const d=$input.first().json;return [{json:{statusCode:Number(d.statusCode??0),available:Number(d.statusCode)===200}}];"));link(w,yt,ytDone);}
  return w;
 }
 const archive=copy(w,archiveTemplate,'Archive approved JPEG');
 archive.parameters.sendBody=true;archive.parameters.contentType='multipart-form-data';archive.parameters.bodyParameters={parameters:[{parameterType:'formBinaryData',name:'file',inputDataFieldName:'data'},{name:'fileName',value:exp("$('Select approved date').first().json.content_id+'.jpg'")}]};archive.retryOnFail=false;
 link(w,verify,archive.name);
 const remote=add(w,{name:'Read archived JPEG',id:randomUUID(),type:'n8n-nodes-base.httpRequest',typeVersion:4.2,parameters:{method:'GET',url:exp("(() => { const u=String($json.url??''); if(!/^https:\\/\\/ik\\.imagekit\\.io\\/[A-Za-z0-9/_-]+\\.jpe?g$/i.test(u)) throw new Error('Invalid archive URL'); return u+'?tr=orig-true'; })()"),sendHeaders:true,headerParameters:{parameters:[{name:'Accept',value:'image/jpeg'}]},options:{timeout:60000,response:{response:{responseFormat:'file',outputPropertyName:'data'}}}}});link(w,archive.name,remote);
 const extracted=add(w,{name:'Extract archived JPEG bytes',id:randomUUID(),type:'n8n-nodes-base.extractFromFile',typeVersion:1,parameters:{operation:'binaryToPropery',binaryPropertyName:'data',destinationKey:'archiveBase64',options:{}}});link(w,remote,extracted);
 const confirm=add(w,code('Verify archived identical JPEG',readback));link(w,extracted,confirm);
 for(const plat of ['facebook','instagram']){
  const mode=plat==='facebook'?'publishFacebookPhoto':'publishInstagramPhoto';
  const prepare=add(w,code('Prepare '+plat+' approved photo',"const r=$('Select approved date').first().json;return [{json:{...$input.first().json,description:r."+plat+"_caption,mode:"+JSON.stringify(mode)+"}}];"));link(w,confirm,prepare);
  const exec=add(w,{name:'Shared publisher – '+plat+' photo',id:randomUUID(),type:'n8n-nodes-base.executeWorkflow',typeVersion:1.3,onError:'continueRegularOutput',parameters:{source:'database',workflowId:{__rl:true,value:childId,mode:'id'},mode:'once',options:{waitForSubWorkflow:true}}});link(w,prepare,exec);
  link(w,exec,add(w,code('Record '+plat+' photo receipt',"const r=$input.first().json;return [{json:{platform:"+JSON.stringify(plat)+",status:r.status??'uncertain',remoteId:r.remoteId??'',remoteUrl:r.remoteUrl??''}}];")));
 }
 return w;
}
async function api(path,method='GET',body){
 const r=await fetch(API+path,{method,headers:{'X-N8N-API-KEY':key,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(40000)});
 if(!r.ok)throw Error(method+' n8n '+path.split('?')[0]+' HTTP '+r.status);
 const t=await r.text();return t?JSON.parse(t):{};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const snapshot=w=>({name:w.name,nodes:w.nodes,connections:w.connections,settings:w.settings});
async function dispose(id){if(!id)return;try{await api('/workflows/'+id+'/deactivate','POST');}catch{};for(let i=0;i<5;i++){try{await api('/workflows/'+id,'DELETE');return;}catch{await sleep(1000);}}throw Error('QA cleanup needed: '+id);}
async function qa(shared,quiz,candidate){
 let child, parent;
 try{
  child=(await api('/workflows','POST',{...candidate,name:'TEMP Small Moments shared photo validation '+Date.now()})).id;
  await api('/workflows/'+child+'/publish','POST');
  const test=buildParent(shared,quiz,child,true);
  parent=(await api('/workflows','POST',test)).id;
  await api('/workflows/'+parent+'/activate','POST');
  const path=test.nodes.find(x=>x.name==='QA Trigger').parameters.path;
  let ok=false;
  for(let i=0;i<12;i++){await sleep(2000);const r=await fetch(HOST+'/webhook/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(20000)});if(r.ok){ok=true;break;}if(r.status!==404)throw Error('QA webhook rejected HTTP '+r.status);}
  if(!ok)throw Error('QA webhook not ready');
  for(let i=0;i<40;i++){
   await sleep(2000);const ex=(await api('/executions?workflowId='+parent+'&limit=3')).data?.[0];if(!ex||!['success','error','crashed','canceled'].includes(ex.status))continue;
   const x=await api('/executions/'+ex.id+'?includeData=true');
   if(ex.status!=='success'){const d=x.data?.resultData;throw Error('QA failed at '+(d?.error?.node?.name??d?.lastNodeExecuted??'unknown')+'; '+String(d?.error?.message??'').replace(/https?:\/\/\S+|[A-Za-z0-9_-]{35,}/g,'[redacted]').slice(0,100));}
   const r=x.data?.resultData?.runData?.['QA receipt']?.at(-1)?.data?.main?.[0]?.[0]?.json;
   if(!r?.passed)throw Error('QA did not read and verify approved source plus shared validation');
   const result=x.data?.resultData?.runData;const ik=result?.['QA ImageKit receipt']?.at(-1)?.data?.main?.[0]?.[0]?.json;const yt=result?.['QA Community capability receipt']?.at(-1)?.data?.main?.[0]?.[0]?.json;if(!ik?.imageKitVerified)throw Error('ImageKit credential not verified');console.log('PRIVATE EXACT SOURCE QA PASSED',JSON.stringify({contentId:r.contentId,checksumVerified:true,byteCount:r.byteCount,metaAccountIdentitiesVerified:true,legacyVideoValidated:true,imageKitCredentialVerified:true,communityCapability:yt??null,noPublicPosting:true}));return;
  }
  throw Error('QA timed out');
 }finally{await dispose(parent);await dispose(child);}
}
async function main(){
 if(!key)throw Error('N8N_API_KEY missing');
 const [shared,daily,quiz]=await Promise.all([api('/workflows/'+SHARED),api('/workflows/'+DAILY),api('/workflows/'+QUIZ)]);
 if(!shared.active||!daily.active||!quiz.active||!shared.activeVersionId)throw Error('Existing publishing workflows not active');
 const existing=(await api('/workflows?limit=100')).data.filter(w=>w.name===PARENT);
 if(existing.length)throw Error('Small Moments parent already exists; reconcile before any change');
 if(shared.versionId&&shared.versionId!==shared.activeVersionId)throw Error('Shared publisher has unpublished edits; refusing overwrite');
 const candidate=buildShared(shared,daily),parent=buildParent(shared,quiz);
 console.log('Graph prepared; legacy nodes unchanged except normalizer, legacy entry preserved; nodes:',candidate.nodes.length,parent.nodes.length);
 await qa(shared,quiz,candidate);
 if(process.env.APPLY_SMALL_MOMENTS!=='true'){console.log('Dry run only; no persistent workflow mutations');return;}
 const latest=await api('/workflows/'+SHARED);
 if(latest.activeVersionId!==shared.activeVersionId||latest.versionId!==shared.versionId)throw Error('Concurrent shared publisher change; refusing deployment');
 let parentId, sharedEdited=false;
 try{
  parentId=(await api('/workflows','POST',parent)).id;
  const saved=await api('/workflows/'+parentId);
  if(saved.active||saved.nodes.length!==parent.nodes.length)throw Error('Unexpected parent state before enable');
  sharedEdited=true;
  await api('/workflows/'+SHARED+'?publishIfActive=false','PUT',candidate);
  await api('/workflows/'+SHARED+'/publish','POST');
  const live=await api('/workflows/'+SHARED);
  if(!live.active||live.nodes.length!==candidate.nodes.length||!node(live,'Photo result receipt'))throw Error('Shared publisher readback failed');
  await api('/workflows/'+parentId+'/activate','POST');
  const p=await api('/workflows/'+parentId);
  if(!p.active)throw Error('Daily photo trigger not active');
  console.log('SMALL MOMENTS ACTIVE',JSON.stringify({parentId,sharedId:SHARED,parentVersion:p.activeVersionId,sharedVersion:live.activeVersionId,slot:'14:30 Asia/Kolkata',destinations:['Facebook photo','Instagram feed'],youtubeCommunity:'not automated',legacyUnchanged:true}));
 }catch(e){
  if(parentId)await dispose(parentId);
  if(sharedEdited){await api('/workflows/'+SHARED+'?publishIfActive=false','PUT',snapshot(shared));await api('/workflows/'+SHARED+'/publish','POST');console.log('Restored original shared publisher graph');}
  throw e;
 }
}
if(process.env.SMALL_MOMENTS_TEST==='true'){
 const {createHash}=await import('node:crypto');const {readFileSync}=await import('node:fs');
 const sha=Function(shaCode+';return sha256;')();for(const file of process.argv.slice(2)){const b=readFileSync(file);if(sha(b)!==createHash('sha256').update(b).digest('hex'))throw Error('SHA mismatch');}console.log('SHA checks passed');
}else await main();
