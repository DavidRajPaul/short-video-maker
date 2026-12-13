// Fix for the 13 Dec evening miss: the evening validators accept exactly 3 hashtags,
// but the 12 Dec writing rules asked for 3 to 5. Evening prompt now asks for exactly 3.
export const MARK="grace-growth evening-hashtags-3 v1";
export const NODE="Build Gemini Prompt";
export const OLD="- hashtags: 3 to 5 tags, broad ones first (prayer, jesus, catholic), then 1 or 2 that match today's theme. No spaces inside a tag.";
export const NEW="- hashtags: exactly 3 tags, never more and never fewer: 2 broad ones first (prayer, jesus or catholic), then 1 that matches today's theme. No spaces inside a tag.";
export function patchEvening(g){
  const w=structuredClone(g);
  const p=w.nodes.find(x=>x.name===NODE);
  if(!p||typeof p.parameters?.jsCode!=="string")throw Error("Missing evening prompt");
  const c=p.parameters.jsCode;
  if(c.includes(MARK))throw Error("already fixed");
  const n=c.split(OLD).length-1;
  if(n!==1)throw Error("Expected hashtag rule once, found "+n);
  p.parameters.jsCode=`/* ${MARK} (2026-12-13) */\n`+c.replace(OLD,NEW);
  return w;
}
