// Grace in a Minute comment inbox. Keeps one n8n workflow, switched off between runs.
// Mode "read" (default): lists recent YouTube, Facebook and Instagram comments.
// Mode "reply": posts only the replies in approved-replies.json (David approves each list first).
// Output is encrypted with report-key.pub.pem because Actions logs on this repo are public.
import {randomUUID,publicEncrypt,randomBytes,createCipheriv,constants} from "node:crypto";
import {readFileSync,existsSync} from "node:fs";
const API="https://meetdavidraj7.n8n-wsk.com/api/v1",HOST="https://meetdavidraj7.n8n-wsk.com";
const key=process.env.N8N_API_KEY;if(!key)throw Error("Missing n8n API secret");
const DIR=new URL(".",import.meta.url).pathname;
const NAME="Grace Comment Inbox (manual, Claude)";
const DAILY="TCMiKoaj2xkNvK1L",PAGE="1106897059166536",IG="17841432429680254",GV="v21.0";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(p,method="GET",data){const r=await fetch(API+p,{method,headers:{"X-N8N-API-KEY":key,Accept:"application/json",...(data?{"Content-Type":"application/json"}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(30000)});const t=await r.text();if(!r.ok)throw Error(method+" "+p+" HTTP "+r.status+" "+t.slice(0,200));return t?JSON.parse(t):{};}
function seal(obj){const pub=readFileSync(DIR+"report-key.pub.pem"),k=randomBytes(32),iv=randomBytes(12);const c=createCipheriv("aes-256-gcm",k,iv);const ct=Buffer.concat([c.update(JSON.stringify(obj)),c.final()]);return [publicEncrypt({key:pub,padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:"sha256"},k),iv,c.getAuthTag(),ct].map(b=>b.toString("base64")).join(".");}

let mode="read",items=[];
const ap=DIR+"approved-replies.json";
if(existsSync(ap)){const a=JSON.parse(readFileSync(ap,"utf8"));if(a.approved===true&&Array.isArray(a.replies)&&a.replies.length){mode="reply";items=a.replies;}}
for(const it of items){if(!["youtube","facebook","instagram"].includes(it.platform)||!it.commentId||!it.text)throw Error("Bad approved reply entry");}

const daily=await api("/workflows/"+DAILY);
const g=daily.activeVersion?.nodes?daily.activeVersion:daily;
const settings=structuredClone(g.nodes.find(n=>n.name==="PUBLISHER SETTINGS - EDIT CLOUDINARY HERE"));
const yt=g.nodes.find(n=>n.credentials?.youTubeOAuth2Api);
if(!settings||!yt)throw Error("Settings or YouTube credential not found in daily workflow");
const ytCred=yt.credentials.youTubeOAuth2Api;

const path="grace-comment-inbox-"+randomUUID();
const node=(name,type,typeVersion,position,parameters,extra={})=>({name,id:randomUUID(),type,typeVersion,position,parameters,...extra});
const code=(name,x,y,js)=>node(name,"n8n-nodes-base.code",2,[x,y],{mode:"runOnceForAllItems",jsCode:js});
const http=(name,x,y,p,cred)=>node(name,"n8n-nodes-base.httpRequest",4.2,[x,y],{method:"GET",options:{},...p,...(cred?{authentication:"predefinedCredentialType",nodeCredentialType:"youTubeOAuth2Api"}:{})},{onError:"continueRegularOutput",...(cred?{credentials:{youTubeOAuth2Api:ytCred}}:{})});
const T="$('PUBLISHER SETTINGS - EDIT CLOUDINARY HERE').first().json.publisherSettings.metaAccessToken";
settings.id=randomUUID();settings.position=[300,300];
const nodes=[
 node("Inbox Trigger","n8n-nodes-base.webhook",2.1,[80,300],{httpMethod:"POST",path,responseMode:"onReceived",options:{}},{webhookId:randomUUID()}),
 settings,
 node("Reply mode?","n8n-nodes-base.if",2.2,[520,300],{conditions:{options:{caseSensitive:true,leftValue:"",typeValidation:"loose",version:2},combinator:"and",conditions:[{id:randomUUID(),leftValue:"={{ $('Inbox Trigger').first().json.body.mode }}",rightValue:"reply",operator:{type:"string",operation:"equals"}}]},options:{}}),
 // read branch
 http("YT My Channel",760,140,{url:"https://www.googleapis.com/youtube/v3/channels?part=id&mine=true"},true),
 http("YT Comment Threads",980,140,{url:"=https://www.googleapis.com/youtube/v3/commentThreads?part=snippet,replies&maxResults=100&order=time&allThreadsRelatedToChannelId={{ $('YT My Channel').first().json.items?.[0]?.id }}"},true),
 http("YT Videos",1090,40,{url:"=https://www.googleapis.com/youtube/v3/videos?part=snippet&maxResults=50&id={{ [...new Set(($('YT Comment Threads').first().json.items||[]).map(t=>t.snippet?.videoId).filter(Boolean))].slice(0,50).join(',') }}"},true),
 http("FB Posts",1200,140,{url:`=https://graph.facebook.com/${GV}/${PAGE}/posts?limit=40&fields=id,message,created_time,permalink_url,comments.limit(50).summary(true).order(reverse_chronological){id,message,created_time,from,comments.limit(25){from,message}}&access_token={{ ${T} }}`}),
 http("FB Reels",1420,140,{url:`=https://graph.facebook.com/${GV}/${PAGE}/video_reels?limit=40&fields=id,description,created_time,permalink_url,comments.limit(50).summary(true).order(reverse_chronological){id,message,created_time,from,comments.limit(25){from,message}}&access_token={{ ${T} }}`}),
 http("IG Media",1640,140,{url:`=https://graph.facebook.com/${GV}/${IG}/media?limit=40&fields=id,caption,timestamp,permalink,comments_count,comments.limit(50){id,text,username,timestamp,replies{id,text,username}}&access_token={{ ${T} }}`}),
 code("Collect Comments",1860,140,`
const pick=n=>{try{return $(n).first().json}catch(e){return {error:String(e.message)}}};
const ch=pick('YT My Channel');const myId=ch.items?.[0]?.id||'';
const out={channelId:myId,errors:{},youtube:[],facebook:[],instagram:[]};
const err=(k,j)=>{if(j?.error)out.errors[k]=typeof j.error==='object'?(j.error.message||JSON.stringify(j.error)).slice(0,300):String(j.error).slice(0,300)};
err('ytChannel',ch);
const yt=pick('YT Comment Threads');err('ytThreads',yt);
for(const t of yt.items||[]){const s=t.snippet?.topLevelComment?.snippet||{};const reps=t.replies?.comments||[];
 out.youtube.push({commentId:t.snippet?.topLevelComment?.id||t.id,videoId:s.videoId||t.snippet?.videoId,author:s.authorDisplayName,authorChannelId:s.authorChannelId?.value,text:s.textOriginal,at:s.publishedAt,replyCount:t.snippet?.totalReplyCount||0,channelReplied:reps.some(r=>r.snippet?.authorChannelId?.value===myId)});}
for(const [k,label] of [['FB Posts','post'],['FB Reels','reel']]){const j=pick(k);err(k,j);
 for(const p of j.data||[])for(const c of p.comments?.data||[])out.facebook.push({commentId:c.id,postId:p.id,kind:label,post:(p.message||p.description||'').slice(0,120),permalink:p.permalink_url,author:c.from?.name,authorId:c.from?.id,text:c.message,at:c.created_time,pageReplied:(c.comments?.data||[]).some(r=>r.from?.id==='${PAGE}')});}
const vids=pick('YT Videos');const titles={};for(const v of vids.items||[])titles[v.id]=v.snippet?.title;for(const c of out.youtube)c.video=titles[c.videoId]||'';
out.diag={fbPosts:(pick('FB Posts').data||[]).length,fbPostCommentTotal:(pick('FB Posts').data||[]).reduce((a,p)=>a+(p.comments?.summary?.total_count||0),0),fbReels:(pick('FB Reels').data||[]).length,fbReelCommentTotal:(pick('FB Reels').data||[]).reduce((a,p)=>a+(p.comments?.summary?.total_count||0),0)};
const ig=pick('IG Media');err('igMedia',ig);
for(const m of ig.data||[])for(const c of m.comments?.data||[])out.instagram.push({commentId:c.id,mediaId:m.id,post:(m.caption||'').slice(0,120),permalink:m.permalink,author:c.username,text:c.text,at:c.timestamp,accountReplied:(c.replies?.data||[]).some(r=>r.username==='graceinaminutetv')});
out.diag.igMedia=(ig.data||[]).length;out.diag.igCommentTotal=(ig.data||[]).reduce((a,m)=>a+(m.comments_count||0),0);
return [{json:out}];`),
 // reply branch
 code("Split Replies",760,460,`return ($('Inbox Trigger').first().json.body.items||[]).map(x=>({json:x}));`),
 node("Which Platform","n8n-nodes-base.switch",3.2,[980,460],{rules:{values:["youtube","facebook","instagram"].map(p=>({conditions:{options:{caseSensitive:true,leftValue:"",typeValidation:"loose",version:2},combinator:"and",conditions:[{id:randomUUID(),leftValue:"={{ $json.platform }}",rightValue:p,operator:{type:"string",operation:"equals"}}]},renameOutput:true,outputKey:p}))},options:{}}),
 http("YT Reply",1220,360,{method:"POST",url:"https://www.googleapis.com/youtube/v3/comments?part=snippet",sendBody:true,specifyBody:"json",jsonBody:"={{ JSON.stringify({ snippet: { parentId: $json.commentId, textOriginal: $json.text } }) }}"},true),
 http("FB Reply",1220,480,{method:"POST",url:`=https://graph.facebook.com/${GV}/{{ $json.commentId }}/comments`,sendBody:true,contentType:"form-urlencoded",bodyParameters:{parameters:[{name:"message",value:"={{ $json.text }}"},{name:"access_token",value:`={{ ${T} }}`}]}}),
 http("IG Reply",1220,600,{method:"POST",url:`=https://graph.facebook.com/${GV}/{{ $json.commentId }}/replies`,sendBody:true,contentType:"form-urlencoded",bodyParameters:{parameters:[{name:"message",value:"={{ $json.text }}"},{name:"access_token",value:`={{ ${T} }}`}]}}),
 code("Collect Replies",1460,480,"return [{json:{results:$input.all().length}}];"),
];
const C={};const link=(a,b,out=0)=>{C[a]??={main:[]};while(C[a].main.length<=out)C[a].main.push([]);C[a].main[out].push({node:b,type:"main",index:0});};
link("Inbox Trigger",settings.name);link(settings.name,"Reply mode?");
link("Reply mode?","Split Replies",0);link("Reply mode?","YT My Channel",1);
["YT My Channel","YT Comment Threads","YT Videos","FB Posts","FB Reels","IG Media","Collect Comments"].reduce((a,b)=>{link(a,b);return b});
link("Split Replies","Which Platform");link("Which Platform","YT Reply",0);link("Which Platform","FB Reply",1);link("Which Platform","IG Reply",2);
for(const r of ["YT Reply","FB Reply","IG Reply"])link(r,"Collect Replies");
const body={name:NAME,nodes,connections:C,settings:{timezone:"Asia/Kolkata",executionOrder:"v1",saveDataSuccessExecution:"all"}};

const found=(await api("/workflows?name="+encodeURIComponent(NAME)+"&limit=5")).data?.find(w=>w.name===NAME);
let id=found?.id;
if(id){await api("/workflows/"+id,"PUT",body);console.log("UPDATED workflow",id);}else{id=(await api("/workflows","POST",body)).id;console.log("CREATED workflow",id);}
let output,status;
try{
 await api("/workflows/"+id+"/activate","POST");
 const start=Date.now();let r;
 for(let i=0;i<12;i++){await sleep(2500);r=await fetch(HOST+"/webhook/"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({mode,items}),signal:AbortSignal.timeout(30000)});if(r.status!==404)break;}
 if(!r.ok)throw Error("Webhook HTTP "+r.status);
 const last=mode==="reply"?"Collect Replies":"Collect Comments";
 for(let i=0;i<60;i++){await sleep(3000);const ex=(await api("/executions?workflowId="+id+"&limit=3")).data?.find(e=>new Date(e.startedAt).getTime()>=start-5000);
  if(!ex||!["success","error","crashed","canceled"].includes(ex.status))continue;status=ex.status;
  const d=await api("/executions/"+ex.id+"?includeData=true");
  output=d.data?.resultData?.runData?.[last]?.at(-1)?.data?.main?.[0]?.[0]?.json??{executionError:String(d.data?.resultData?.error?.message??"no output").slice(0,300),lastNode:d.data?.resultData?.lastNodeExecuted};
  if(mode==="reply"){const rd=d.data?.resultData?.runData||{};output.perNode={};for(const n of ["YT Reply","FB Reply","IG Reply"]){const its=rd[n]?.at(-1)?.data?.main?.[0]||[];output.perNode[n]=its.map(x=>({id:x.json?.id||null,error:x.json?.error?(x.json.error.message||JSON.stringify(x.json.error)).slice(0,300):null}));}}
  break;}
}finally{try{await api("/workflows/"+id+"/deactivate","POST");console.log("Workflow switched off again");}catch(e){console.error("deactivate failed:",e.message)}}
console.log("DIAG",JSON.stringify(output?.diag||{}));
console.log("MODE",mode,"STATUS",status,"COUNTS",JSON.stringify(output?{yt:output.youtube?.length,fb:output.facebook?.length,ig:output.instagram?.length,errors:Object.keys(output.errors||{}),replies:output.results?.length}:null));
console.log("SEALED_REPORT "+seal({mode,status,output}));
