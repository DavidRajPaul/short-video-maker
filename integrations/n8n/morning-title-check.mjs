// Read-only: booleans about where the morning format and title live. Changes nothing.
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const r=await fetch("https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/TCMiKoaj2xkNvK1L",{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error("read failed "+r.status);
const w=await r.json(),g=w.activeVersion;const n=name=>g.nodes.find(x=>x.name===name);
const init=JSON.stringify(n("Init Config")?.parameters??{});
const parse=n("Parse Script")?.parameters?.jsCode??"";
const map=n("Map Script to Expressive Adapter")?.parameters?.jsCode??"";
const orig=parse.slice(parse.indexOf("const __gvOut"),parse.indexOf("const __GV_THEMES="));
console.log(JSON.stringify({
  initConfigExists:Boolean(n("Init Config")),
  initConfigHasFormatField:/["']?format["']?\s*[:=]|"name":"format"/.test(init),
  initConfigMentionsMorningPrayer:init.includes("morning_prayer"),
  mapReadsFormatFromInitConfig:/\$\(\\?['"]Init Config\\?['"]\)[^;]{0,120}format/.test(map),
  parseOutputsShortTitleKey:/short_title\s*:/.test(orig),
  parseReadsInitConfig:orig.includes("Init Config"),
  parseRunMode:n("Parse Script")?.parameters?.mode??"runOnceForAllItems"
}));
