// Dec 20, on David's "Add the alert": a countdown whose post can't be confirmed on every platform
// sends the same MISSED email as the other slots (the Dec 20 countdown stalled on an expired Google login, no alert came).
import {randomUUID} from "node:crypto";
export const MARK="grace-growth countdown-unconfirmed-alert v1";
export const CHECK="Check Countdown Delivery";
export const SEND="Send Countdown Missed Alert";
export const LAST="Record instagram Delivery Result";
export const CHECK_CODE=String.raw`/* ${MARK} (2026-12-20) */
const plats = ['youtube', 'facebook', 'instagram'];
const nice = { youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram' };
const rows = [];
for (const p of plats) {
  let j = {};
  try { j = $('Record ' + p + ' Delivery Result').last().json || {}; } catch (e) { j = { status: 'not reached' }; }
  const err = j.error ? String(j.error.message || j.error) : '';
  rows.push({ p: nice[p], status: String(j.status || 'unknown'), error: err.slice(0, 300) });
}
const bad = rows.filter(r => r.status !== 'published');
if (!bad.length) return [];
const now = $now.setZone('Asia/Kolkata');
let hint = 'Open the countdown run in n8n to see which step stopped.';
if (bad.some(r => /reconnect|credential|unauthori[sz]ed|invalid_grant|\b401\b|\b403\b/i.test(r.error))) hint = 'A login has expired. In n8n, open Credentials and reconnect the account named below. The post may still appear later, so check the channel before posting it by hand.';
const subject = 'MISSED — Afternoon quote or Christmas countdown (1 PM), ' + now.toFormat('d LLL');
const body = [
  "Grace In A Minute could not confirm today's Christmas countdown post on " + bad.map(r => r.p).join(', ') + ' (' + now.toFormat('d LLL, h:mm a') + ' IST).',
  '',
  'What happened: ' + hint,
  '',
  ...rows.map(r => r.p + ': ' + r.status + (r.error ? ' (' + r.error + ')' : ''))
].join('\n');
return [{ json: { subject, body } }];`;
export function patchChild(g, sendNode){
  const w=structuredClone(g);
  if(w.nodes.some(n=>String(n.parameters?.jsCode||"").includes(MARK)))throw Error("already patched");
  const last=w.nodes.find(n=>n.name===LAST);if(!last)throw Error("Missing "+LAST);
  const out=w.connections[LAST]?.main?.flat()||[];if(out.length)throw Error("Last record node already has outputs");
  if(!sendNode||sendNode.type!=="n8n-nodes-base.gmail"||!sendNode.credentials)throw Error("Alert mail node not usable");
  const to=sendNode.parameters?.sendTo;
  if(typeof to!=="string"||!/^[^\s@=${}]+@[^\s@{}]+\.[a-z]{2,}$/i.test(to.trim()))throw Error("Recipient is not a plain address");
  const [x,y]=last.position||[0,0];
  w.nodes.push({id:randomUUID(),name:CHECK,type:"n8n-nodes-base.code",typeVersion:2,position:[x+240,y],parameters:{jsCode:CHECK_CODE}});
  w.nodes.push({id:randomUUID(),name:SEND,type:"n8n-nodes-base.gmail",typeVersion:sendNode.typeVersion,position:[x+480,y],credentials:structuredClone(sendNode.credentials),
    parameters:{sendTo:to.trim(),subject:"={{ $json.subject }}",emailType:"text",message:"={{ $json.body }}",options:{appendAttribution:false}}});
  w.connections[LAST]={main:[[{node:CHECK,type:"main",index:0}]]};
  w.connections[CHECK]={main:[[{node:SEND,type:"main",index:0}]]};
  return w;
}
