// Dec 20, on David's "Make it live": morning prayer titles name the moment the viewer is in.
// Titles that named a hard moment got 100 to 470 views; abstract ones (Steady Grace, Daily Catholic Grace) got 1 to 43.
// The prompt now asks for the day's theme headline exactly, and the title check swaps any other title for the theme
// title (or its alternate), so YouTube, Facebook, Instagram and the thumbnail all carry it.
export const MARK="grace-growth morning-title-moment v1";
export const OLD_A=`Use the headline '" + t.title + "' or a fresh 3-7 word headline about this exact moment.`;
export const NEW_A=`Use exactly this headline: '" + t.title + "'. It names the moment the viewer is in, so do not swap it for an abstract virtue such as Steady Grace or Holy Ordinary Labor.`;
export const OLD_B="if (!title || seen.has(__gvNorm(title))) {";
export const NEW_B="if (!title || seen.has(__gvNorm(title)) || (__gvNorm(title) !== __gvNorm(t.title) && __gvNorm(title) !== __gvNorm(t.alt))) {";
export function patchDaily(g){
  const w=structuredClone(g);const changed={};
  for(const n of w.nodes){const c=n.parameters?.jsCode;if(typeof c!=="string")continue;
    if(c.includes(MARK))throw Error("already patched");
    const a=c.split(OLD_A).length-1,b=c.split(OLD_B).length-1;
    if(!a&&!b)continue;
    if(a>1||b>1)throw Error("Rule found more than once in "+n.name);
    n.parameters.jsCode=`/* ${MARK} (2026-12-20) */\n`+c.split(OLD_A).join(NEW_A).split(OLD_B).join(NEW_B);
    changed[n.name]={prompt:a,title:b};}
  const tot=Object.values(changed).reduce((s,x)=>({prompt:s.prompt+x.prompt,title:s.title+x.title}),{prompt:0,title:0});
  if(tot.prompt!==1||tot.title!==2)throw Error("Expected 1 prompt rule and 2 title checks, found "+JSON.stringify(tot));
  return {graph:w,changed};
}
