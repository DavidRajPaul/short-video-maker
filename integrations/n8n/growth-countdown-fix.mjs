// Dec 18 fix for the 1 PM Christmas countdown (David asked: "check this, fix this, make sure the SEO keywords are there in all the platforms").
// 1) When Railway reports a failed render, wait 60 s and render again (up to 4 more tries) before giving up.
// 2) Keyword-rich title, description and tags for every countdown post (YouTube, Facebook, Instagram share one input).
import {randomUUID} from "node:crypto";
export const MARK_RETRY="grace-growth countdown-render-retry v1";
export const MARK_SEO="grace-growth countdown-seo v2";
export const MARK_SEO_V1="grace-growth countdown-seo v1";
export const BUILD="Build Shared Publisher Input - VALIDATION ONLY";
export const SEO="SEO Countdown Metadata";
export const READY="Quiz Render Ready?";
export const FAILED_IF="Render Failed - Retry?";
export const PREP="Prepare Render Retry";
export const WAIT="Wait Before Render Retry";
export const CHOOSE="Choose Unused Verified Puzzle";

export const RETRY_CODE=`/* ${MARK_RETRY} (2026-12-18) */
// Railway sometimes answers "fetch failed" right after a render starts. Wait and render again instead of failing the post.
const tries = $runIndex + 1;
if (tries > 4) throw new Error('Railway quiz renderer failed after 5 tries: ' + String($json.error || '').slice(0, 120));
return [{ json: $(${JSON.stringify(CHOOSE)}).first().json }];`;

export const SEO_CODE=`/* ${MARK_SEO} (2026-12-18) */
const out = JSON.parse(JSON.stringify($input.first().json));
const p = out.publisherInput;
if (!p || typeof p !== 'object') return [{ json: out }];
const oldTitle = String(p.title || '');
const oldDesc = String(p.description || '').replace(/\\\\n/g, '\\n');
const m = oldTitle.match(/(\\d+)\\s+Days?\\s+(?:to|until)\\s+(Christmas Eve|Christmas|Birth of Christ)/i);
const lines = oldDesc.split('\\n');
const lead = (lines[0] || '').replace(/#[\\p{L}\\p{N}_]+/gu, '').replace(/\\s+/g, ' ').trim();
const credits = lines.slice(1).map(s => s.trim()).filter(s => /music|kevin macleod|incompetech|creative ?commons|licen[cs]e|attribution/i.test(s));
if (m) {
  const n = Number(m[1]);
  const word = n === 1 ? 'Day' : 'Days';
  const target = /eve/i.test(m[2]) ? 'Christmas Eve' : /birth/i.test(m[2]) ? 'Birth of Christ' : 'Christmas';
  let t = n + ' ' + word + ' to ' + target + ' 🎄 Advent Countdown Prayer | Grace In A Minute';
  if (t.length > 100) t = n + ' ' + word + ' to ' + target + ' 🎄 Christmas Countdown | Grace In A Minute';
  p.title = t;
  const first = lead || (n + ' ' + word + ' to ' + target + '! 🎄');
  const body = [
    first,
    'Count down to the birth of Jesus with us this Advent. Every afternoon a short Christmas countdown prayer to keep Christ at the centre of Christmas 2026.',
    'What are you praying for this Christmas? Tell us in the comments 🙏',
    '🔔 Follow Grace in a Minute for a Christmas countdown every afternoon, a prayer every morning and a Bible verse every evening.',
    '#ChristmasCountdown #Advent #Jesus #GraceInAMinute'
  ];
  const d = body.join('\\n') + (credits.length ? '\\n\\n' + credits.join('\\n') : '');
  if (d.length >= 20 && d.length <= 5000) p.description = d;
}
const seoTags = ['Christmas countdown','Christmas 2026','Advent','Advent 2026','Jesus','birth of Jesus','birth of Christ','Christmas prayer','Christian shorts','Catholic','Bible verse','daily prayer','Merry Christmas','Christmas Eve','Grace In A Minute','Christian Christmas','Advent devotional','Jesus is the reason for the season'];
const old = Array.isArray(p.tags) ? p.tags.map(String) : [];
const seen = new Set(); const tags = [];
for (const t of [...seoTags, ...old]) { const k = t.toLowerCase().replace(/[^a-z0-9]/g, ''); if (!k || seen.has(k)) continue; seen.add(k); tags.push(t); }
p.tags = tags.slice(0, 18);
return [{ json: out }];`;

const mapStrings=(x,f)=>typeof x==="string"?f(x):Array.isArray(x)?x.map(v=>mapStrings(v,f)):x&&typeof x==="object"?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,mapStrings(v,f)])):x;
const refForms=name=>[`$('${name}')`,`$("${name}")`,`$node["${name}"]`,`$node['${name}']`];

export function patchCountdown(g){
  const w=structuredClone(g);
  const byName=n=>w.nodes.find(x=>x.name===n);
  if(w.nodes.some(n=>typeof n.parameters?.jsCode==="string"&&(n.parameters.jsCode.includes(MARK_RETRY)||n.parameters.jsCode.includes(MARK_SEO))))throw Error("already fixed");
  for(const n of [BUILD,READY,CHOOSE])if(!byName(n))throw Error("Missing node "+n);
  const build=byName(BUILD),ready=byName(READY);
  const create=w.nodes.find(n=>n.name.startsWith("Create PRIVATE Quiz Video"));
  const waitRender=w.nodes.find(n=>n.name==="Quiz Wait for Render");
  if(!create||!waitRender)throw Error("Missing render nodes");
  const rc=w.connections[READY]?.main;
  if(!rc||rc.length<2||rc[1].length!==1||!rc[1][0].node.startsWith("Quiz Abort"))throw Error("Unexpected render-ready wiring");
  const abort=rc[1][0].node;
  const [bx,by]=build.position||[0,0];const [rx,ry]=ready.position||[0,0];
  // Retry loop on the failed branch.
  w.nodes.push({id:randomUUID(),name:FAILED_IF,type:"n8n-nodes-base.if",typeVersion:2.2,position:[rx+220,ry+200],parameters:{conditions:{options:{caseSensitive:true,leftValue:"",typeValidation:"loose",version:2},conditions:[{id:randomUUID(),leftValue:"={{ $json.status }}",rightValue:"failed",operator:{type:"string",operation:"equals"}}],combinator:"and"},looseTypeValidation:true,options:{}}});
  w.nodes.push({id:randomUUID(),name:PREP,type:"n8n-nodes-base.code",typeVersion:2,position:[rx+440,ry+120],parameters:{jsCode:RETRY_CODE}});
  const wn=structuredClone(waitRender);wn.id=randomUUID();wn.name=WAIT;wn.position=[rx+660,ry+120];if(wn.webhookId)wn.webhookId=randomUUID();
  if(typeof wn.parameters?.amount!=="number")throw Error("Unexpected wait node");
  wn.parameters.amount=Math.round(60*wn.parameters.amount/20);
  w.nodes.push(wn);
  w.connections[READY].main[1]=[{node:FAILED_IF,type:"main",index:0}];
  w.connections[FAILED_IF]={main:[[{node:PREP,type:"main",index:0}],[{node:abort,type:"main",index:0}]]};
  w.connections[PREP]={main:[[{node:WAIT,type:"main",index:0}]]};
  w.connections[WAIT]={main:[[{node:create.name,type:"main",index:0}]]};
  // SEO node between Build and whatever Build fed.
  w.nodes.push({id:randomUUID(),name:SEO,type:"n8n-nodes-base.code",typeVersion:2,position:[bx+110,by+180],parameters:{jsCode:SEO_CODE}});
  w.connections[SEO]=w.connections[BUILD]||{main:[[]]};
  w.connections[BUILD]={main:[[{node:SEO,type:"main",index:0}]]};
  const refs={};
  for(const n of w.nodes){if(n.name===BUILD||n.name===SEO)continue;let c=0;
    n.parameters=mapStrings(n.parameters,s=>{let r=s;for(const [a,b] of refForms(BUILD).map((f,i)=>[f,refForms(SEO)[i]])){const k=r.split(a).length-1;if(k){c+=k;r=r.split(a).join(b);}}return r;});
    if(c)refs[n.name]=c;}
  return {graph:w,refs,abort,waitAmount:wn.parameters.amount,waitUnit:wn.parameters.unit??null};
}
