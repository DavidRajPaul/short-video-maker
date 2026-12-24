// Dec 25, on David's "Yes update it and I want the Christmas wish to be posted now itself and not at 1PM".
// 1) SEO step v3: Christmas Day and Dec 26 posts get their own title, caption and tags (no countdown or Advent tags); real line breaks.
// 2) "Mark Christmas Posted": remembers a date once all three platforms say published.
// 3) "Skip If Posted Early": the 1 PM call skips a date that is already marked, so nothing posts twice.
// 4) Temporary early run (added, then removed): a one-minute schedule that hands the countdown today's date.
import {randomUUID} from "node:crypto";
export const SEO="SEO Countdown Metadata";
export const MARK_V2="grace-growth countdown-seo v2";
export const MARK_V3="grace-growth countdown-seo v3";
export const MARK_POSTED="grace-growth christmas-posted-mark v1";
export const MARK_SKIP="grace-growth christmas-skip-if-posted v1";
export const ENTRY="When called by afternoon quote";
export const SKIP="Skip If Posted Early";
export const POSTED="Mark Christmas Posted";
export const LAST="Record instagram Delivery Result";
export const CHECK="Check Countdown Delivery";
export const XMAS_TAGS=['Merry Christmas','Christmas 2026','Christmas Day','birth of Jesus','birth of Christ','Jesus','Christmas prayer','Christmas blessing','Christian shorts','Catholic','Bible verse','Silent Night','Nativity','Emmanuel','Christmas wishes','Christian Christmas','Jesus is the reason for the season','Grace In A Minute'];
export const AFTER_TAGS=['Christmas 2026','Christmastide','Jesus','birth of Christ','Christmas blessing','Christian shorts','Catholic','Bible verse','daily prayer','morning prayer','Christian Christmas','Grace In A Minute'];
export function seoCode(base){
  // base is the live v2 code; v3 adds a Christmas Day / Dec 26 branch before the countdown branch.
  if(!base.includes(MARK_V2))throw Error("SEO v2 not found");
  const A="const m = oldTitle.match(";
  if(base.split(A).length!==2)throw Error("SEO anchor not found once");
  const branch=`const xmasDay = /merry christmas/i.test(oldTitle);
const afterDay = /next christmas/i.test(oldTitle);
if (xmasDay || afterDay) {
  const cr = oldDesc.split('\\n').slice(1).map(s => s.trim()).filter(s => /music|kevin macleod|incompetech|creative ?commons|licen[cs]e|attribution/i.test(s));
  const tail = cr.length ? '\\n\\n' + cr.join('\\n') : '';
  if (xmasDay) {
    p.title = 'Merry Christmas! ✨ The Birth of Christ | Grace In A Minute';
    p.description = [
      'Merry Christmas! Today we celebrate the Birth of Christ. 🎄✨',
      'For unto us a child is born (Isaiah 9:6). Thank you for counting down to Christmas with us this Advent.',
      'What are you thanking God for this Christmas? Tell us in the comments 🙏',
      '🔔 Follow Grace in a Minute for a prayer every morning and a Bible verse every evening.',
      '#MerryChristmas #Jesus #GraceInAMinute'
    ].join('\\n') + tail;
    p.tags = ${JSON.stringify(XMAS_TAGS)};
  } else {
    p.description = [
      (oldDesc.split('\\n')[0] || '').trim() || 'Christmas has passed, but its joy remains. 🎄',
      'The joy of Christmas stays with us. What will you carry from this Christmas into the new year? Tell us in the comments 🙏',
      '🔔 Follow Grace in a Minute for a prayer every morning and a Bible verse every evening.'
    ].join('\\n') + tail;
    p.tags = ${JSON.stringify(AFTER_TAGS)};
  }
  return [{ json: out }];
}
`;
  return base.replace(MARK_V2,MARK_V3).replace(A,branch+A);
}
export const POSTED_CODE=String.raw`/* ${MARK_POSTED} (2026-12-25) */
const plats = ['youtube', 'facebook', 'instagram'];
let all = true;
for (const p of plats) { let j = {}; try { j = $('Record ' + p + ' Delivery Result').last().json || {}; } catch (e) {} if (String(j.status || '') !== 'published') all = false; }
if (all) {
  let date = '';
  try { date = String($('Choose Unused Verified Puzzle').first().json.date || ''); } catch (e) {}
  if (/^\d{4}-\d\d-\d\d$/.test(date)) { const sd = $getWorkflowStaticData('global'); sd.gracePosted = sd.gracePosted || {}; sd.gracePosted[date] = new Date().toISOString(); }
}
return $input.all();`;
export const SKIP_CODE=String.raw`/* ${MARK_SKIP} (2026-12-25) */
// The 1 PM run skips a date whose post already went out on all three platforms (for example the early Christmas Day post).
const sd = $getWorkflowStaticData('global');
const date = String($json.date || '');
if (date && sd.gracePosted && sd.gracePosted[date]) return [];
return $input.all();`;
export function patchChild(g){
  const w=structuredClone(g);const by=n=>w.nodes.find(x=>x.name===n);
  if(w.nodes.some(n=>n.name===SKIP||n.name===POSTED))throw Error("already patched");
  const seo=by(SEO);if(!seo)throw Error("Missing SEO");seo.parameters.jsCode=seoCode(seo.parameters.jsCode);
  const entry=by(ENTRY);if(!entry)throw Error("Missing entry");
  const eOut=w.connections[ENTRY]?.main?.[0];if(!eOut||eOut.length!==1)throw Error("Unexpected entry wiring");
  const lOut=w.connections[LAST]?.main?.[0];if(!lOut||lOut.length!==1||lOut[0].node!==CHECK)throw Error("Unexpected end wiring");
  const [ex,ey]=entry.position||[0,0];const last=by(LAST);const [lx,ly]=last.position||[0,0];
  w.nodes.push({id:randomUUID(),name:SKIP,type:"n8n-nodes-base.code",typeVersion:2,position:[ex+110,ey+160],parameters:{jsCode:SKIP_CODE}});
  w.nodes.push({id:randomUUID(),name:POSTED,type:"n8n-nodes-base.code",typeVersion:2,position:[lx+120,ly+160],parameters:{jsCode:POSTED_CODE}});
  w.connections[SKIP]={main:[eOut]};w.connections[ENTRY]={main:[[{node:SKIP,type:"main",index:0}]]};
  w.connections[POSTED]={main:[lOut]};w.connections[LAST]={main:[[{node:POSTED,type:"main",index:0}]]};
  return w;
}
