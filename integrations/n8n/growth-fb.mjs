// David, 12 Dec 2026: "full access to change the script" to grow YouTube subscribers.
// Facebook has ~10k followers and YouTube ~440, so each Facebook Reel description gets a line
// that sends viewers to YouTube. Original node code runs unchanged inside a wrapper.
export const MARK="grace-growth fb-to-youtube v1";
export const NODE="FB Reel Build Finish Payload";
export const POST=String.raw`
let vid = ''; try { vid = String($('Edit Fields').first().json.youtube_video_id || ''); } catch (e) {}
let ch = ''; try { const u = $('Upload a video').first().json; ch = String((u && (u.snippet && u.snippet.channelId || u.channelId)) || ''); } catch (e) {}
const link = /^UC[\w-]{20,}$/.test(ch) ? 'https://www.youtube.com/channel/' + ch + '?sub_confirmation=1' : (/^[\w-]{6,20}$/.test(vid) ? 'https://www.youtube.com/shorts/' + vid : '');
if (!link) return __fbOut;
const line = '\n\n▶️ Subscribe on YouTube for a new prayer every morning: ' + link;
const add = s => (typeof s === 'string' && !s.includes('Subscribe on YouTube')) ? s.trimEnd() + line : s;
const items = Array.isArray(__fbOut) ? __fbOut : [__fbOut];
for (const it of items) {
  const j = it && it.json ? it.json : it; if (!j || typeof j !== 'object') continue;
  if (j.publishBody && typeof j.publishBody === 'object') { if (typeof j.publishBody.description === 'string') j.publishBody.description = add(j.publishBody.description); }
  else if (typeof j.publishBody === 'string') { try { const b = JSON.parse(j.publishBody); if (b && typeof b.description === 'string') { b.description = add(b.description); j.publishBody = JSON.stringify(b); } } catch (e) {} }
}
return __fbOut;`;
export function patchFb(code){
  if(code.includes(MARK))throw Error("already patched");
  return `/* ${MARK} (2026-12-12): original node code runs unchanged below; output post-processed. */\nconst __fbOut = await (async () => {\n${code}\n})();\ntry {${POST}\n} catch (e) { return __fbOut; }\n`;
}
export function patchDaily(g){
  const w=structuredClone(g);const n=w.nodes.find(x=>x.name===NODE);
  if(!n||typeof n.parameters?.jsCode!=="string")throw Error("Missing "+NODE);
  n.parameters.jsCode=patchFb(n.parameters.jsCode);return w;
}
