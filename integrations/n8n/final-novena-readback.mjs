
import {randomUUID} from 'node:crypto';
const H='https://meetdavidraj7.n8n-wsk.com',A=H+'/api/v1',key=process.env.N8N_API_KEY;
if(!key)throw Error('Missing n8n credential');
async function api(path,method='GET',body){const res=await fetch(A+path,{method,headers:{'X-N8N-API-KEY':key,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(40000)});if(!res.ok)throw Error(method+' n8n HTTP '+res.status);const t=await res.text();return t?JSON.parse(t):{};}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const [daily,shared]=await Promise.all([api('/workflows/TCMiKoaj2xkNvK1L'),api('/workflows/UyXSFUjWdkjuqK1p')]);
const node=(w,n)=>{const x=w.nodes.find(x=>x.name===n);if(!x)throw Error('Expected publishing node missing');return x};
const ledger=node(shared,'Read Publication Attempts'),google=ledger.credentials?.googleSheetsOAuth2Api,doc=ledger.parameters.documentId?.value;
if(!google?.id||!/^[A-Za-z0-9_-]{25,}$/.test(doc))throw Error('Private ledger credential or ID not found');
const yt=[...shared.nodes,...daily.nodes].find(n=>n.credentials?.youTubeOAuth2Api?.id)?.credentials?.youTubeOAuth2Api;
if(!yt?.id)throw Error('Missing YouTube credential');
const fb=node(daily,'FB Publish Quote Photo'),ig=node(daily,'IG Create Quote Image Container');
const ver=JSON.stringify([fb.parameters.url,ig.parameters.url]).match(/v\d+\.\d+/)?.[0]??'v23.0';
const path='comment-audit-'+randomUUID(),nodes=[],connections={};
const add=(name,type,parameters,extra={})=>{nodes.push({name,id:randomUUID(),type,typeVersion:type.endsWith('webhook')?2.1:type.endsWith('code')?2:4.2,position:[nodes.length*200,0],parameters,...extra});return name};
const link=(a,b)=>{(connections[a]??={main:[[]]}).main[0].push({node:b,type:'main',index:0})};
const start=add('Read-only trigger','n8n-nodes-base.webhook',{httpMethod:'POST',path,responseMode:'onReceived',options:{}},{webhookId:randomUUID()});
const settings=node(shared,'PUBLISHER SETTINGS - EDIT CLOUDINARY HERE');if(settings.type==='n8n-nodes-base.code'){const c=String(settings.parameters.jsCode??'');if(!c||/\b(?:fetch|require|eval|import|console\.|httpRequest|execFile|spawn|writeFile)\s*\(/i.test(c)||/\$workflowStaticData|\$getWorkflowStaticData|\$execution\.customData/i.test(c))throw Error('Account settings code not passive; stop');}else if(settings.type!=='n8n-nodes-base.set')throw Error('Account settings type not supported');nodes.push({...structuredClone(settings),id:randomUUID(),disabled:false,position:[200,220]});link(start,settings.name);
const common={method:'GET',sendQuery:true,options:{timeout:45000,response:{response:{neverError:true,fullResponse:true}}}};
function meta(name,template,endpoint,fields){const token=template.parameters.queryParameters?.parameters?.find(x=>x.name==='access_token');if(!token)throw Error('Existing Meta request has no token reference');const text=String(token.value??'');const refs=[...text.matchAll(/\$\(['"]([^'"]+)['"]\)/g)].map(x=>x[1]);console.log('Token source',name,{refs,env:text.includes('$env'),vars:text.includes('$vars'),input:text.includes('$json'),expression:text.startsWith('=')});return add(name,'n8n-nodes-base.httpRequest',{...common,url:'https://graph.facebook.com/'+ver+'/'+endpoint,authentication:template.parameters.authentication??'none',...(template.parameters.nodeCredentialType?{nodeCredentialType:template.parameters.nodeCredentialType}:{}),queryParameters:{parameters:[token,{name:'fields',value:fields},{name:'limit',value:'35'}]}},{...(template.credentials?{credentials:template.credentials}:{}),onError:'continueRegularOutput'});}

const fbposts=meta('Facebook recent posts',fb,'1106897059166536/published_posts','id,message,created_time,permalink_url');
const fbvideos=meta('Facebook recent videos',fb,'1106897059166536/videos','id,description,created_time,permalink_url');
const igmedia=meta('Instagram recent media',ig,'17841432429680254/media','id,caption,timestamp,permalink,media_type');
for(const n of [fbposts,fbvideos,igmedia])link(settings.name,n);
let id;
try {
 id=(await api('/workflows','POST',{name:'TEMP Grace final Novena public receipt read '+Date.now(),nodes,connections,settings:{executionOrder:'v1',saveDataSuccessExecution:'all',saveDataErrorExecution:'all'}})).id;
 await api('/workflows/'+id+'/activate','POST');
 for(let i=0;i<10;i++){await wait(1800);const res=await fetch(H+'/webhook/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(15000)});if(res.ok)break;if(i===9||res.status!==404)throw Error('Read trigger HTTP '+res.status)}
 let done=false;
 for(let i=0;i<45;i++){
  await wait(2000);const ex=(await api('/executions?workflowId='+id+'&limit=1')).data?.[0];
  if(!ex||!['success','error','crashed','canceled'].includes(ex.status))continue;
  if(ex.status!=='success')throw Error('Read execution failed');
  const run=await api('/executions/'+ex.id+'?includeData=true');
  const data=run.data?.resultData?.runData??{};
  for(const name of [fbposts,fbvideos,igmedia]){
   const raw=data[name]?.[0]?.data?.main?.[0]?.[0]?.json??{};
   const body=raw.body??raw;
   const matches=(body.data??[]).filter(p=>/novena[^\n]{0,40}day\s*[89]\b/i.test(p.message??p.description??p.caption??'')).map(p=>({id:p.id,time:p.timestamp??p.created_time,url:p.permalink??p.permalink_url,title:String(p.message??p.description??p.caption??'').split(/[\r\n]/)[0].slice(0,150)}));
   console.log('NOVENA PUBLIC RECEIPTS',JSON.stringify({edge:name,status:raw.statusCode??(raw.error?0:200),records:body.data?.length??0,matches}));
  }
  done=true;break;
 }
 if(!done)throw Error('Read audit timed out');
}finally{if(id){try{await api('/workflows/'+id+'/deactivate','POST')}catch{};await api('/workflows/'+id,'DELETE');console.log('Temporary read-only workflow removed')}}
