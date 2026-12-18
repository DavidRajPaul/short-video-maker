// Read-only: find whether the Dec 18 Miracle Story Reel is on the Facebook Page.
// Reads the Meta token from the workflow's settings node, masks it, and makes only GET calls.
const base='https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/U42EdDDy0KfSh6Te';
const page='1106897059166536', graph='https://graph.facebook.com/v25.0';
const videoId=process.env.VIDEO_ID||'1671446407774572';
const r=await fetch(base,{headers:{'X-N8N-API-KEY':process.env.N8N_API_KEY}});
if(!r.ok)throw Error('n8n HTTP '+r.status);
const w=await r.json();
console.log('workflow active',w.active,'version',w.versionId,'activeVersion',w.activeVersionId??w.activeVersion?.versionId,'nodes',w.nodes.length);
console.log('FB nodes:',w.nodes.filter(n=>n.name.startsWith('MC FB')).map(n=>n.name).join(' | '));
const s=w.nodes.find(n=>n.name==='PUBLISHER SETTINGS - EDIT CLOUDINARY HERE');
console.log('settings node type',s?.type,'param keys',Object.keys(s?.parameters??{}).join(','));
const text=JSON.stringify(s?.parameters??{});
const m=text.match(/metaAccessToken[^A-Za-z0-9]{1,12}(EA[A-Za-z0-9]{40,})/)||text.match(/(EAA[A-Za-z0-9]{40,})/);
if(!m){console.log('No token found in settings node');process.exit(1);}
const tok=m[1];console.log('::add-mask::'+tok);
const g=async(path,q)=>{const u=new URL(graph+path);for(const[k,v]of Object.entries(q))u.searchParams.set(k,v);u.searchParams.set('access_token',tok);const x=await fetch(u);const j=await x.json();return {http:x.status,j};};
const v=await g('/'+videoId,{fields:'id,status,published,created_time,permalink_url,title,description,length'});
const vj=v.j;if(vj.description)vj.description=vj.description.slice(0,80);
console.log('VIDEO',v.http,JSON.stringify(vj));
const since=Math.floor(Date.parse('2026-12-18T00:00:00Z')/1000);
const reels=await g('/'+page+'/video_reels',{fields:'id,created_time,title,description,status,permalink_url',since:String(since),limit:'25'});
for(const x of reels.j.data??[])console.log('REEL',x.id,x.created_time,(x.title||'').slice(0,60),'|',(x.description||'').slice(0,60),'|',JSON.stringify(x.status??{}),x.permalink_url??'');
if(reels.j.error)console.log('REELS ERROR',JSON.stringify(reels.j.error).slice(0,300));
const vids=await g('/'+page+'/videos',{fields:'id,created_time,title,published,permalink_url',since:String(since),limit:'25'});
for(const x of vids.j.data??[])console.log('VIDEO-LIST',x.id,x.created_time,x.published,(x.title||'').slice(0,60),x.permalink_url??'');
if(vids.j.error)console.log('VIDEOS ERROR',JSON.stringify(vids.j.error).slice(0,300));
const ig=await g('/18079294895774922',{fields:'id,media_type,timestamp,permalink,children{id}'});
console.log('IG',ig.http,JSON.stringify({id:ig.j.id,type:ig.j.media_type,ts:ig.j.timestamp,link:ig.j.permalink,slides:ig.j.children?.data?.length,err:ig.j.error?.message}));
