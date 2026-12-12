// Pure helpers for the approved missed-post retry and alert (David, 12 Dec 2026: "Make all three live").
// No secrets, no workflow data. Used by growth-retry-release.mjs and the local test.
export const ALERT_NAME="Grace In A Minute | Missed Post Alerts";
export const RETRY_NODE="Retry Script Once";

export const ALERT_CODE=String.raw`const e = $json.execution || {};
const w = $json.workflow || {};
const now = $now.setZone('Asia/Kolkata');
const h = now.hour;
const quiz = /Brain Teaser|Quiz/i.test(w.name || '');
const key = quiz ? 'quiz' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
const labels = { morning: 'Morning prayer (7 AM)', afternoon: 'Afternoon quote or Christmas countdown (1 PM)', evening: 'Evening verse (7:30 PM)', quiz: 'Bible quiz (4 PM)' };
const slot = labels[key];
const msg = String((e.error && e.error.message) || 'Unknown error').slice(0, 400);
let hint = 'Open the run link below to see the step that stopped.';
if (/reconnect|credential|unauthori[sz]ed|invalid_grant|\b401\b|\b403\b/i.test(msg)) hint = 'A login has expired. In n8n, open Credentials and reconnect the account named in the error. The next slot posts normally after that.';
else if (/Script failed twice|refused|Incomplete/i.test(msg)) hint = 'The AI writer gave an unusable script, and the automatic retry did not fix it. Nothing was posted for this slot.';
else if (/render|Railway|Abort/i.test(msg)) hint = 'The video render failed, also on the automatic retry. The render service on Railway may need a restart.';
const sd = $getWorkflowStaticData('global');
sd.alerted = sd.alerted || {};
sd.alerted[now.toFormat('yyyy-LL-dd') + ':' + key] = true;
for (const k of Object.keys(sd.alerted)) if (k < now.minus({ days: 7 }).toFormat('yyyy-LL-dd')) delete sd.alerted[k];
const subject = 'MISSED — ' + slot + ', ' + now.toFormat('d LLL');
const body = [
  'Grace In A Minute could not publish the ' + slot + ' post today (' + now.toFormat('d LLL, h:mm a') + ' IST).',
  '',
  'What happened: ' + hint,
  '',
  'Step that stopped: ' + (e.lastNodeExecuted || 'unknown'),
  'Error: ' + msg,
  'Workflow: ' + (w.name || ''),
  e.url ? 'Run: ' + e.url : ''
].join('\n');
return [{ json: { subject, body } }];`;

export const WATCH_CODE=String.raw`const now = $now.setZone('Asia/Kolkata');
const slot = now.hour < 12 ? 'morning' : 'evening';
const sd = $getWorkflowStaticData('global');
if (sd.alerted && sd.alerted[now.toFormat('yyyy-LL-dd') + ':' + slot]) return [];
const start = slot === 'morning' ? now.set({ hour: 7, minute: 0, second: 0, millisecond: 0 }) : now.set({ hour: 19, minute: 30, second: 0, millisecond: 0 });
const end = slot === 'morning' ? now.set({ hour: 13, minute: 0, second: 0, millisecond: 0 }) : now;
const subjectOf = j => String(j.Subject || j.subject || (j.headers && (j.headers.subject || j.headers.Subject)) || '');
const found = $input.all().map(i => i.json || {}).some(j => {
  const s = subjectOf(j);
  if (!/^PUBLISHED/i.test(s)) return false;
  if ((slot === 'evening') !== s.includes(' | ')) return false;
  const t = Number(j.internalDate);
  if (!t) return true;
  const ts = DateTime.fromMillis(t).setZone('Asia/Kolkata');
  return ts >= start && ts <= end;
});
if (found) return [];
const label = slot === 'morning' ? 'Morning prayer (7 AM)' : 'Evening verse (7:30 PM)';
return [{ json: {
  subject: 'MISSED — ' + label + ', ' + now.toFormat('d LLL'),
  body: [
    'No PUBLISHED email has come for today\'s ' + label + ' post as of ' + now.toFormat('h:mm a') + ' IST, so it most likely did not go out.',
    '',
    'The run may have stopped without an error. In n8n, open Executions for "Daily Schedule: Morning, Quote & Evening Verse" to see the step where it stopped.'
  ].join('\n')
} }];`;

export const RETRY_CODE=String.raw`// grace-growth retry v1: one more try when the script comes back unusable.
if ($runIndex >= 1) {
  throw new Error('Script failed twice: the AI writer returned an unusable script, also on the retry.');
}
return $('Build Gemini Prompt').all().map(i => ({ json: i.json }));`;

const uid=()=>([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^Math.random()*16>>4).toString(16));

// Build the alerts workflow from the daily SEND EMAIL node (credential and recipient copied, never printed).
export function buildAlerts(sendNode){
  if(!sendNode||sendNode.type!=="n8n-nodes-base.gmail")throw Error("SEND EMAIL node not usable");
  const to=sendNode.parameters?.sendTo;
  if(typeof to!=="string"||!/^[^\s@=${}]+@[^\s@{}]+\.[a-z]{2,}$/i.test(to.trim()))throw Error("Recipient is not a plain address");
  if(!sendNode.credentials||!Object.keys(sendNode.credentials).length)throw Error("No mail credential");
  const tv=sendNode.typeVersion;
  const send=(name,pos)=>({id:uid(),name,type:"n8n-nodes-base.gmail",typeVersion:tv,position:pos,credentials:structuredClone(sendNode.credentials),
    parameters:{sendTo:to.trim(),subject:"={{ $json.subject }}",emailType:"text",message:"={{ $json.body }}",options:{appendAttribution:false}}});
  const nodes=[
    {id:uid(),name:"When a Grace workflow fails",type:"n8n-nodes-base.errorTrigger",typeVersion:1,position:[0,0],parameters:{}},
    {id:uid(),name:"Build Failure Alert",type:"n8n-nodes-base.code",typeVersion:2,position:[240,0],parameters:{jsCode:ALERT_CODE}},
    send("Send Failure Alert",[480,0]),
    {id:uid(),name:"Check After Each Video Slot",type:"n8n-nodes-base.scheduleTrigger",typeVersion:1.2,position:[0,260],
      parameters:{rule:{interval:[{triggerAtHour:8,triggerAtMinute:30},{triggerAtHour:21,triggerAtMinute:30}]}}},
    {id:uid(),name:"Find Today's PUBLISHED Emails",type:"n8n-nodes-base.gmail",typeVersion:tv,position:[240,260],credentials:structuredClone(sendNode.credentials),alwaysOutputData:true,
      parameters:{operation:"getAll",returnAll:false,limit:20,filters:{q:"=subject:PUBLISHED after:{{ Math.floor($now.minus({hours: 14}).toSeconds()) }}"}}},
    {id:uid(),name:"Was The Slot Published?",type:"n8n-nodes-base.code",typeVersion:2,position:[480,260],parameters:{jsCode:WATCH_CODE}},
    send("Send Missed Post Alert",[720,260])
  ];
  const connections={
    "When a Grace workflow fails":{main:[[{node:"Build Failure Alert",type:"main",index:0}]]},
    "Build Failure Alert":{main:[[{node:"Send Failure Alert",type:"main",index:0}]]},
    "Check After Each Video Slot":{main:[[{node:"Find Today's PUBLISHED Emails",type:"main",index:0}]]},
    "Find Today's PUBLISHED Emails":{main:[[{node:"Was The Slot Published?",type:"main",index:0}]]},
    "Was The Slot Published?":{main:[[{node:"Send Missed Post Alert",type:"main",index:0}]]}
  };
  return {name:ALERT_NAME,nodes,connections,settings:{executionOrder:"v1",timezone:"Asia/Kolkata"}};
}

// Patch a daily graph: retry loop after an unusable script, node retries on the evening and Christmas sub-runs.
export function patchDaily(g){
  const w=structuredClone(g);
  const byName=n=>{const x=w.nodes.find(y=>y.name===n);if(!x)throw Error("Missing node "+n);return x;};
  if(w.nodes.some(n=>n.name===RETRY_NODE))throw Error("Retry already present");
  const fatal3=byName("Fatal 3?"),fail=byName("Append Run Log Failure");
  byName("Build Gemini Prompt");byName("Use Evening Verse Fallback?");
  const out=w.connections["Fatal 3?"]?.main;
  if(!out||!out[0]?.some(c=>c.node==="Append Run Log Failure")||!out[1]?.some(c=>c.node==="Build Movie Payload"))throw Error("Fatal 3? wiring not as expected");
  const pos=[fail.position[0],Math.max(fail.position[1],fatal3.position[1])+220];
  w.nodes.push({id:uid(),name:RETRY_NODE,type:"n8n-nodes-base.code",typeVersion:2,position:pos,parameters:{jsCode:RETRY_CODE}});
  out[0].push({node:RETRY_NODE,type:"main",index:0});
  w.connections[RETRY_NODE]={main:[[{node:"Use Evening Verse Fallback?",type:"main",index:0}]]};
  for(const [name,tries] of [["Generate Validated Evening Script",3],["Run Christmas Video Instead of Quote",2]]){
    const n=byName(name);if(n.type!=="n8n-nodes-base.executeWorkflow")throw Error(name+" type changed");
    n.retryOnFail=true;n.maxTries=tries;n.waitBetweenTries=5000;
  }
  return w;
}
export const CHANGED=["Generate Validated Evening Script","Run Christmas Video Instead of Quote",RETRY_NODE];
