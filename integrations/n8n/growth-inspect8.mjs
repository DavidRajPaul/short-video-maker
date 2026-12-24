// Read-only: structure needed to post the Christmas Day wish early. Prints names, types, schedule rules and booleans only.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const log=o=>console.log(JSON.stringify(o));
const act=w=>w.activeVersion?.nodes?{nodes:w.activeVersion.nodes,connections:w.activeVersion.connections}:{nodes:w.nodes,connections:w.connections};
const daily=act(await api("workflows/TCMiKoaj2xkNvK1L"));
const child=act(await api("workflows/lw6IvbrIW71nU1nO"));
const wl=(await api("workflows?limit=100")).data;const pubMeta=wl.find(w=>/Shared Publisher/.test(w.name));
const pub=act(await api("workflows/"+pubMeta.id));
const down=(g,start,depth=6)=>{const seen=new Set();let q=[start];for(let d=0;d<depth;d++){const nq=[];for(const n of q){for(const [i,outs] of (g.connections[n]?.main||[]).entries())for(const c of outs||[]){if(!seen.has(c.node)){seen.add(c.node);nq.push(c.node);}}}q=nq;}return [...seen];};
const up=(g,target)=>Object.entries(g.connections).filter(([k,v])=>(v.main||[]).flat().some(c=>c&&c.node===target)).map(([k])=>k);
const RC="Run Christmas Video Instead of Quote";
log({dailyTriggers:daily.nodes.filter(n=>/trigger|schedule|cron/i.test(n.type)).map(n=>({name:n.name,type:n.type,rule:n.parameters?.rule}))});
log({upstreamOfRC:up(daily,RC),rcOutputs:(daily.connections[RC]?.main||[]).map(o=>(o||[]).map(c=>c.node)),downstreamOfRC:down(daily,RC,4)});
for(const n of up(daily,RC)){const node=daily.nodes.find(x=>x.name===n);log({upNode:n,type:node.type});}
const wh=child.nodes.find(n=>/webhook/i.test(n.type));const au=child.nodes.find(n=>n.name==="Authorize One-time Christmas Post");
log({webhook:wh?{name:wh.name,method:wh.parameters?.httpMethod,auth:wh.parameters?.authentication||"none",responseMode:wh.parameters?.responseMode,hasCredential:!!wh.credentials}:null});
if(au){const c=String(au.parameters?.jsCode||"");log({authType:au.type,usesEnv:/\$env/.test(c),usesHeaders:/headers/.test(c),usesQuery:/query/.test(c),usesBody:/body/.test(c),usesStatic:/getWorkflowStaticData/.test(c),headerKeys:[...c.matchAll(/headers\??\.?\[?['"]?([a-z0-9_-]+)/gi)].map(m=>m[1]),queryKeys:[...c.matchAll(/query\??\.?\[?['"]?([a-z0-9_]+)/gi)].map(m=>m[1]),bodyKeys:[...c.matchAll(/body\??\.?\[?['"]?([a-z0-9_]+)/gi)].map(m=>m[1]),dateMentions:[...c.matchAll(/20\d\d-\d\d-\d\d/g)].map(m=>m[0]),lines:c.split("\n").length});}
const ch=child.nodes.find(n=>n.name==="Choose Unused Verified Puzzle");const cc=String(ch?.parameters?.jsCode||"");
log({chooseUsesWebhookDate:/body|query|date/.test(cc),chooseMentions:[...cc.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1])});
const cr=child.nodes.find(n=>n.name.startsWith("Create PRIVATE"));log({createBodyMentionsDate:/date/.test(JSON.stringify(cr?.parameters||{}))});
const pc=pub.nodes.filter(n=>typeof n.parameters?.jsCode==="string").filter(n=>/already|duplicate|dedup|published_videos|contentId/i.test(n.parameters.jsCode)).map(n=>({name:n.name,already:/already/i.test(n.parameters.jsCode),duplicate:/duplicate|dedup/i.test(n.parameters.jsCode)}));
log({publisherDedupeHints:pc,publisherNodeNames:pub.nodes.map(n=>n.name)});
