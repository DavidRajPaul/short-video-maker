// Creates (or updates while it is still switched off) the separate n8n workflow
// "Grace In A Minute | Miracle Story Carousels (daily)". It is always saved INACTIVE.
// Logins, the Meta token and the alert address are cloned from existing n8n nodes at
// deploy time, so nothing secret is written to git. Refuses to touch an active workflow.
const API = "https://meetdavidraj7.n8n-wsk.com/api/v1", key = process.env.N8N_API_KEY;
if (!key) throw Error("N8N_API_KEY missing");
const NAME = "Grace In A Minute | Miracle Story Carousels (daily)";
const PUBLISHER = "UyXSFUjWdkjuqK1p", ERROR_WF = "YzFGPWOE1TAAjjOv";
const MANIFEST = "https://raw.githubusercontent.com/DavidRajPaul/short-video-maker/miracle-carousel-media/miracle/manifest.json";
const IG = "17841432429680254", PAGE = "1106897059166536", G = "https://graph.facebook.com/v25.0";
const SETTINGS = "PUBLISHER SETTINGS - EDIT CLOUDINARY HERE";
const TOKEN = `={{$('${SETTINGS}').first().json.publisherSettings.metaAccessToken}}`;

const call = async (method, p, body) => {
  const r = await fetch(API + p, { method, headers: { "X-N8N-API-KEY": key, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw Error(`${method} ${p} ${r.status} ${t.slice(0, 400)}`);
  return t ? JSON.parse(t) : {};
};
const clone = (wf, name) => {
  const n = wf.nodes.find(x => x.name === name);
  if (!n) throw Error("node not found: " + name);
  return JSON.parse(JSON.stringify(n));
};

const pub = await call("GET", "/workflows/" + PUBLISHER);
const settingsNode = clone(pub, SETTINGS);
const readLedger = clone(pub, "Read Publication Attempts");
const appendLedger = clone(pub, "Append Publish Claim Before Upload");
const ytUpload = clone(pub, "Public YouTube Upload");
console.log("ledger read params", JSON.stringify(readLedger.parameters).replace(/"value":"[^"]{30,}"/g,'"value":"[id]"').slice(0, 900));
console.log("yt upload param keys", Object.keys(ytUpload.parameters), Object.keys(ytUpload.parameters.options ?? {}));

// Find a working Gmail send node (alerts) to copy its login and recipient.
let gmail = null;
for (const id of [ERROR_WF]) {
  try { const wf = await call("GET", "/workflows/" + id); gmail = wf.nodes.find(n => n.type === "n8n-nodes-base.gmail" && !n.disabled); } catch (e) { console.log("could not read", id, e.message.slice(0, 80)); }
}
if (!gmail) {
  const list = await call("GET", "/workflows?limit=250");
  for (const w of list.data ?? []) {
    const wf = await call("GET", "/workflows/" + w.id);
    gmail = wf.nodes.find(n => n.type === "n8n-nodes-base.gmail" && !n.disabled && Object.values(n.credentials ?? {}).some(c => /GraceInAMinute - Gmail/.test(c.name)));
    if (gmail) { console.log("gmail node from", w.name); break; }
  }
}
if (!gmail) throw Error("No Gmail node to clone");
console.log("gmail params keys", Object.keys(gmail.parameters ?? {}), "typeVersion", gmail.typeVersion, "cred", Object.values(gmail.credentials ?? {}).map(c => c.name));

let x = 0; const pos = (col, row) => [col * 260, row * 200];
const N = (name, type, typeVersion, parameters, col, row, extra = {}) => ({ id: crypto.randomUUID(), name, type, typeVersion, position: pos(col, row), parameters, ...extra });
const code = (name, js, col, row, extra = {}) => N(name, "n8n-nodes-base.code", 2, { jsCode: js }, col, row, extra);
const soft = { onError: "continueRegularOutput" };
const retry = { retryOnFail: true, maxTries: 3, waitBetweenTries: 5000 };
const ifTrue = (name, expr, col, row) => N(name, "n8n-nodes-base.if", 2, {
  conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "loose" }, conditions: [{ id: crypto.randomUUID(), leftValue: expr, rightValue: "", operator: { type: "boolean", operation: "true", singleValue: true } }], combinator: "and" }, options: {} }, col, row);
const form = (pairs) => ({ parameters: pairs.map(([name, value]) => ({ name, value })) });
const tokenQuery = { sendQuery: true, queryParameters: form([["access_token", TOKEN]]) };
const S = "$('MC Story').first().json";

const ledgerRow = `function row(platform,status,remote_id,remote_url,err){
 const clean=s=>String(s??'').replace(/access_token=[^&\\s"]+/gi,'access_token=[hidden]').replace(/\\bEAA[A-Za-z0-9]{10,}/g,'[hidden]').slice(0,480);
 const st=${S};
 return {json:{platform,status,ledger:{event_id:$execution.id+'-'+status+'-'+platform,content_id:st.story.contentId,content_type:'miracle_carousel',platform,status,remote_id:String(remote_id??''),remote_url:String(remote_url??''),attempted_at_utc:st.utc,completed_at_utc:new Date().toISOString(),error_code:status==='published'?'':'publish_failed',error_message:clean(err),attempt_number:'1',source_workflow:'GraceMiracleCarousel'}}};
}
const errOf=j=>j?.error?.message??j?.error?.description??(typeof j?.error==='string'?j.error:'')??'';`;

const nodes = [
  N("Miracle Carousel — 6:45 PM IST", "n8n-nodes-base.scheduleTrigger", 1.2, { rule: { interval: [{ field: "cronExpression", expression: "45 18 * * *" }] } }, 0, 2),
  Object.assign(settingsNode, { id: crypto.randomUUID(), position: pos(1, 2) }),
  N("MC Read Manifest", "n8n-nodes-base.httpRequest", 4.2, { url: "=" + MANIFEST + "?t={{Date.now()}}", options: { response: { response: { responseFormat: "json" } } } }, 2, 2, retry),
  Object.assign(readLedger, { id: crypto.randomUUID(), name: "MC Read Ledger", position: pos(3, 2), alwaysOutputData: true, executeOnce: true }),
  code("MC Pick Story", `const m=$('MC Read Manifest').first().json;
const rows=$('MC Read Ledger').all().map(i=>i.json??{});
const has=(cid,p)=>rows.some(r=>String(r.content_id??'')===cid&&String(r.platform??'')===p&&String(r.status??'').trim()!=='');
// Switch a platform off here (false) without touching the rest.
const ON={instagram_carousel:true,facebook_album:true,youtube_short:true};
const stories=Array.isArray(m.stories)?m.stories:[];
if(!stories.length)throw new Error('Miracle manifest has no stories');
const left=stories.filter(s=>!has(s.contentId,'instagram_carousel'));
if(!left.length)return [];
const story=left[0];
const ok=u=>/^https:\\/\\/raw\\.githubusercontent\\.com\\/DavidRajPaul\\/short-video-maker\\/[0-9a-f]{40}\\/miracle\\//.test(String(u));
if(!Array.isArray(story.slides)||story.slides.length<2||story.slides.length>10||!story.slides.every(ok)||!ok(story.short))throw new Error('Unexpected media in manifest for '+story.contentId);
if(!story.caption||story.caption.length>2200)throw new Error('Caption missing or too long for '+story.contentId);
// Dec 16: David asked to see each carousel before it posts. A story posts only when the ledger has
// an approval row for it (platform 'approval', status 'approved') naming this exact media commit.
const approved=rows.some(r=>String(r.content_id??'')===story.contentId&&String(r.platform??'')==='approval'&&String(r.status??'').trim()==='approved'&&String(r.remote_id??'').trim()===String(m.mediaCommit));
if(!approved)return [{json:{story,approved:false,go:{ig:false,fb:false,yt:false},remainingAfter:left.length,utc:new Date().toISOString()}}];
const go={ig:ON.instagram_carousel,fb:ON.facebook_album&&!has(story.contentId,'facebook_album'),yt:ON.youtube_short&&!has(story.contentId,'youtube_short')};
return [{json:{story,approved:true,go,remainingAfter:left.length-1,utc:new Date().toISOString()}}];`, 4, 2),
  code("MC Build Claims", `const p=$input.first().json;const out=[];
if(!p.approved)return [{json:{ledger:{event_id:$execution.id+'-not_approved-approval',content_id:p.story.contentId,content_type:'miracle_carousel',platform:'approval',status:'not_approved',remote_id:String($('MC Read Manifest').first().json.mediaCommit??''),remote_url:'',attempted_at_utc:p.utc,completed_at_utc:new Date().toISOString(),error_code:'',error_message:'Not posted: waiting for David to look at the preview',attempt_number:'1',source_workflow:'GraceMiracleCarousel'}}}];
const add=pl=>out.push({json:{ledger:{event_id:$execution.id+'-claim-'+pl,content_id:p.story.contentId,content_type:'miracle_carousel',platform:pl,status:'claimed',remote_id:'',remote_url:'',attempted_at_utc:p.utc,completed_at_utc:'',error_code:'',error_message:'',attempt_number:'1',source_workflow:'GraceMiracleCarousel'}}});
if(p.go.ig)add('instagram_carousel');if(p.go.fb)add('facebook_album');if(p.go.yt)add('youtube_short');
return out;`, 5, 2),
  Object.assign(appendLedger, { id: crypto.randomUUID(), name: "MC Append Claims", position: pos(6, 2) }),
  code("MC Story", `const p=$('MC Pick Story').first().json;return p.approved?[{json:p}]:[];`, 7, 2, { executeOnce: true }),

  // Instagram carousel
  code("MC IG Slides", `return ${S}.story.slides.map(u=>({json:{image_url:u}}));`, 8, 0),
  N("MC IG Create Item", "n8n-nodes-base.httpRequest", 4.2, { method: "POST", url: `${G}/${IG}/media`, ...tokenQuery, sendBody: true, contentType: "form-urlencoded", bodyParameters: form([["image_url", "={{$json.image_url}}"], ["is_carousel_item", "true"]]), options: {} }, 9, 0, { ...soft, ...retry }),
  code("MC IG Check Items", `${ledgerRow}
const items=$input.all().map(i=>i.json);const ids=items.map(j=>j.id).filter(Boolean);
if(ids.length!==${S}.story.slides.length)return [{json:{ok:false,...row('instagram_carousel','failed','','', 'slide upload failed: '+(items.map(errOf).find(Boolean)||'missing ids')).json}}];
return [{json:{ok:true,children:ids.join(',')}}];`, 10, 0),
  ifTrue("MC IG Items OK?", "={{$json.ok}}", 11, 0),
  N("MC IG Create Carousel", "n8n-nodes-base.httpRequest", 4.2, { method: "POST", url: `${G}/${IG}/media`, ...tokenQuery, sendBody: true, contentType: "form-urlencoded", bodyParameters: form([["media_type", "CAROUSEL"], ["children", "={{$json.children}}"], ["caption", `={{${S}.story.caption}}`]]), options: {} }, 12, 0, { ...soft, ...retry }),
  N("MC IG Wait", "n8n-nodes-base.wait", 1.1, { resume: "timeInterval", amount: 20, unit: "seconds" }, 13, 0, { webhookId: crypto.randomUUID() }),
  N("MC IG Publish", "n8n-nodes-base.httpRequest", 4.2, { method: "POST", url: `${G}/${IG}/media_publish`, ...tokenQuery, sendBody: true, contentType: "form-urlencoded", bodyParameters: form([["creation_id", "={{$('MC IG Create Carousel').first().json.id}}"]]), options: {} }, 14, 0, { ...soft, retryOnFail: true, maxTries: 3, waitBetweenTries: 15000 }),
  N("MC IG Permalink", "n8n-nodes-base.httpRequest", 4.2, { url: `=${G}/{{$json.id || 'missing'}}`, sendQuery: true, queryParameters: form([["fields", "permalink"], ["access_token", TOKEN]]), options: {} }, 15, 0, soft),
  code("MC IG Outcome", `${ledgerRow}
const c=$('MC IG Create Carousel').first().json, p=$('MC IG Publish').first().json, l=$input.first().json;
if(p.id)return [row('instagram_carousel','published',p.id,l.permalink||'')];
return [row('instagram_carousel','failed','','',errOf(p)||errOf(c)||'publish returned no id')];`, 16, 0),

  // Facebook album post
  ifTrue("MC FB Go?", `={{${S}.go.fb}}`, 8, 2),
  code("MC FB Slides", `return ${S}.story.slides.map(u=>({json:{url:u}}));`, 9, 2),
  N("MC FB Upload Photo", "n8n-nodes-base.httpRequest", 4.2, { method: "POST", url: `${G}/${PAGE}/photos`, ...tokenQuery, sendBody: true, contentType: "form-urlencoded", bodyParameters: form([["url", "={{$json.url}}"], ["published", "false"]]), options: {} }, 10, 2, { ...soft, ...retry }),
  code("MC FB Check Photos", `${ledgerRow}
const items=$input.all().map(i=>i.json);const ids=items.map(j=>j.id).filter(Boolean);
if(ids.length!==${S}.story.slides.length)return [{json:{ok:false,...row('facebook_album','failed','','', 'photo upload failed: '+(items.map(errOf).find(Boolean)||'missing ids')).json}}];
return [{json:{ok:true,body:{message:${S}.story.caption,attached_media:ids.map(id=>({media_fbid:id}))}}}];`, 11, 2),
  ifTrue("MC FB Photos OK?", "={{$json.ok}}", 12, 2),
  N("MC FB Post", "n8n-nodes-base.httpRequest", 4.2, { method: "POST", url: `${G}/${PAGE}/feed`, ...tokenQuery, sendBody: true, specifyBody: "json", jsonBody: "={{ JSON.stringify($json.body) }}", options: {} }, 13, 2, { ...soft, ...retry }),
  code("MC FB Outcome", `${ledgerRow}
const p=$input.first().json;
if(p.id)return [row('facebook_album','published',p.id,'https://www.facebook.com/'+p.id)];
return [row('facebook_album','failed','','',errOf(p)||'post returned no id')];`, 14, 2),

  // YouTube Short
  ifTrue("MC YT Go?", `={{${S}.go.yt}}`, 8, 4),
  N("MC YT Download Short", "n8n-nodes-base.httpRequest", 4.2, { url: `={{${S}.story.short}}`, options: { response: { response: { responseFormat: "file" } } } }, 9, 4, { ...soft, ...retry }),
  Object.assign(ytUpload, { id: crypto.randomUUID(), name: "MC YT Upload", position: pos(10, 4), ...soft,
    parameters: { ...ytUpload.parameters, title: `={{${S}.story.yt.title}}`, options: { ...(ytUpload.parameters.options ?? {}), description: `={{${S}.story.yt.description}}`, tags: `={{${S}.story.yt.tagsCsv}}`, privacyStatus: "public" } } }),
  code("MC YT Outcome", `${ledgerRow}
const j=$input.first().json;const id=j.id??j.videoId??j.uploadId;
if(id)return [row('youtube_short','published',id,'https://youtube.com/shorts/'+id)];
return [row('youtube_short','failed','','',errOf(j)||'upload returned no id')];`, 11, 4),

  // Record + alerts
  Object.assign(clone(pub, "Record Publish Outcome In Ledger"), { id: crypto.randomUUID(), name: "MC Record Outcome", position: pos(17, 2) }),
  N("MC Failed?", "n8n-nodes-base.if", 2, { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "loose" }, conditions: [{ id: crypto.randomUUID(), leftValue: "={{$json.status}}", rightValue: "failed", operator: { type: "string", operation: "equals" } }], combinator: "and" }, options: {} }, 17, 4),
  Object.assign(JSON.parse(JSON.stringify(gmail)), { id: crypto.randomUUID(), name: "MC Email Failure", position: pos(18, 4), webhookId: crypto.randomUUID(),
    parameters: { ...gmail.parameters, subject: "=Miracle carousel did not post on {{$json.platform}}", emailType: "text", message: `=The daily miracle story "{{${S}.story.title}}" did not post on {{$json.platform}}.\n\nReason: {{$json.ledger.error_message}}\n\nThe other platforms are not affected. Ask Claude in the grace-in-a-minute channel to look at it.` } }),
  N("MC Low Stock?", "n8n-nodes-base.if", 2, { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "loose" }, conditions: [{ id: crypto.randomUUID(), leftValue: "={{[7,3,1,0].includes(Number($json.remainingAfter))}}", rightValue: "", operator: { type: "boolean", operation: "true", singleValue: true } }], combinator: "and" }, options: {} }, 8, 6),
  Object.assign(JSON.parse(JSON.stringify(gmail)), { id: crypto.randomUUID(), name: "MC Email Low Stock", position: pos(9, 6), webhookId: crypto.randomUUID(),
    parameters: { ...gmail.parameters, subject: "=Miracle story list: {{$json.remainingAfter}} left", emailType: "text", message: "=The daily miracle carousel list has {{$json.remainingAfter}} stories left after today's post.\n\nAsk Claude in the grace-in-a-minute channel to check and add the next batch. Every new story goes through the same authenticity check." } }),
];
const names = new Set(); for (const n of nodes) { if (names.has(n.name)) throw Error("dup " + n.name); names.add(n.name); }
const C = (...targets) => ({ main: [targets.map(t => ({ node: t, type: "main", index: 0 }))] });
const C2 = (t, f) => ({ main: [t.map(n => ({ node: n, type: "main", index: 0 })), f.map(n => ({ node: n, type: "main", index: 0 }))] });
const connections = {
  "Miracle Carousel — 6:45 PM IST": C(SETTINGS),
  [SETTINGS]: C("MC Read Manifest"),
  "MC Read Manifest": C("MC Read Ledger"),
  "MC Read Ledger": C("MC Pick Story"),
  "MC Pick Story": C("MC Build Claims"),
  "MC Build Claims": C("MC Append Claims"),
  "MC Append Claims": C("MC Story"),
  "MC Story": C("MC IG Slides", "MC FB Go?", "MC YT Go?", "MC Low Stock?"),
  "MC IG Slides": C("MC IG Create Item"),
  "MC IG Create Item": C("MC IG Check Items"),
  "MC IG Check Items": C("MC IG Items OK?"),
  "MC IG Items OK?": C2(["MC IG Create Carousel"], ["MC Record Outcome", "MC Failed?"]),
  "MC IG Create Carousel": C("MC IG Wait"),
  "MC IG Wait": C("MC IG Publish"),
  "MC IG Publish": C("MC IG Permalink"),
  "MC IG Permalink": C("MC IG Outcome"),
  "MC IG Outcome": C("MC Record Outcome", "MC Failed?"),
  "MC FB Go?": C2(["MC FB Slides"], []),
  "MC FB Slides": C("MC FB Upload Photo"),
  "MC FB Upload Photo": C("MC FB Check Photos"),
  "MC FB Check Photos": C("MC FB Photos OK?"),
  "MC FB Photos OK?": C2(["MC FB Post"], ["MC Record Outcome", "MC Failed?"]),
  "MC FB Post": C("MC FB Outcome"),
  "MC FB Outcome": C("MC Record Outcome", "MC Failed?"),
  "MC YT Go?": C2(["MC YT Download Short"], []),
  "MC YT Download Short": C("MC YT Upload"),
  "MC YT Upload": C("MC YT Outcome"),
  "MC YT Outcome": C("MC Record Outcome", "MC Failed?"),
  "MC Failed?": C2(["MC Email Failure"], []),
  "MC Low Stock?": C2(["MC Email Low Stock"], []),
};
for (const [from, v] of Object.entries(connections)) { if (!names.has(from)) throw Error("bad from " + from); for (const o of v.main) for (const t of o) if (!names.has(t.node)) throw Error("bad to " + t.node); }

const settings = { timezone: "Asia/Kolkata", executionOrder: "v1", errorWorkflow: ERROR_WF, saveDataErrorExecution: "all", saveDataSuccessExecution: "all" };
const body = { name: NAME, nodes, connections, settings };

const list = await call("GET", "/workflows?limit=250");
const existing = (list.data ?? []).find(w => w.name === NAME);
let saved;
if (existing) {
  if (existing.active) throw Error("Refusing: the daily workflow is already switched on. Switch it off first.");
  saved = await call("PUT", "/workflows/" + existing.id, body);
  console.log("updated", existing.id);
} else {
  saved = await call("POST", "/workflows", body);
  console.log("created", saved.id);
}
const back = await call("GET", "/workflows/" + saved.id);
if (back.active) throw Error("Unexpected: workflow is active");
console.log(`READBACK id=${back.id} name=${back.name} active=${back.active} versionId=${back.versionId} nodes=${back.nodes.length}`);
for (const n of back.nodes) console.log(`N ${n.name} | ${n.type} | cred=${Object.values(n.credentials ?? {}).map(c => c.name).join(",")} | onError=${n.onError ?? ""}`);
console.log("settings", JSON.stringify(back.settings));
