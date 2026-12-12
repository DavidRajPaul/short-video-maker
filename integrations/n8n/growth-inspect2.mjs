// Read-only. For the title/description/hashtag change: prints only node names, field names,
// parameter paths and yes/no flags. Never prints code, text or secrets.
const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const get=async id=>{const r=await fetch(root+id,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("HTTP "+r.status);return r.json();};
const flags=s=>({
  len:s.length,
  addsHashLiteral:/['"`]#['"`]|['"`]#\$\{|`#\$\{/.test(s),
  stripsHash:/replace\(\s*\/[^/]*#/.test(s),
  hashtagsMapped:/hashtags[\s\S]{0,120}\.map\(/.test(s),
  hashtagsSplit:/hashtags[\s\S]{0,80}\.split\(/.test(s),
  hashtagsIsArray:/Array\.isArray\([^)]*hashtags/.test(s),
  descThenHashtags:/description[\s\S]{0,160}hashtags/.test(s),
  descAssigned:/description\s*[:=]/.test(s),
  hashtagsAssigned:/hashtags\s*[:=]/.test(s),
  titleAssigned:/\btitle\s*[:=]/.test(s),
  coverTitleAssigned:/coverTitle\s*[:=]/.test(s),
  shortTitleAssigned:/short_title\s*[:=]/.test(s),
  returnsArray:/return\s*\[|return\s+items|return\s+\$input\.all|\.map\(/.test(s),
  usesRunIndex:/\$runIndex/.test(s),
  usesNow:/\$now|new Date\(|getHours|DateTime/.test(s),
  mentionsMorning:/morning/i.test(s),mentionsEvening:/evening/i.test(s),
  mentionsDay:/\bDay\b/.test(s),mentionsSeries:/series/i.test(s),
  mentionsFollow:/follow/i.test(s),
  anchor:s.includes("Use a distinctive 3–7 word emotional headline."),
  gvWrapped:s.includes("const __gvOut = await (async () => {"),
  jsonKeysInPrompt:(s.match(/"(title|short_title|description|hashtags|tags|coverTitle|caption)"\s*:/g)||[]).length,
  fieldRefs:[...new Set([...s.matchAll(/\$json(?:\?)?\.([A-Za-z_]+)/g)].map(m=>m[1]))].slice(0,25),
  nodeRefs:[...new Set([...s.matchAll(/\$\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m=>m[1]))]
});
function leaves(o,p="",out=[]){if(typeof o==="string")out.push([p,o]);else if(o&&typeof o==="object")for(const [k,v] of Object.entries(o))leaves(v,p?p+"."+k:k,out);return out;}
const want={daily:["Init Config","Build Gemini Prompt","Parse Script","Build Movie Payload","Map Script to Expressive Adapter","Expressive Narration Adapter","Validate and Apply Narration","Prepare YouTube Data","Upload a video","Prepare Published Video Row","FB Reel Build Finish Payload","IG Create Container","Build Combined Email","YT Download Cover JPEG"],
  evening:["Build Gemini Prompt","Validate Gemini","Format Accepted Script","Use Reviewed Reflection or Hold","Build Movie Payload","Map Script to Expressive Adapter"]};
for(const [label,id] of [["daily","TCMiKoaj2xkNvK1L"],["evening","SULIT6FziuqHYS1G"]]){
  const w=await get(id);const nodes=(w.activeVersion||w).nodes;
  console.log("### "+label+" activeVersion="+w.activeVersionId);
  for(const name of want[label]){
    const n=nodes.find(x=>x.name===name);if(!n){console.log(name,"MISSING");continue;}
    if(typeof n.parameters?.jsCode==="string"){console.log(JSON.stringify({node:name,mode:n.parameters.mode||"all",...flags(n.parameters.jsCode)}));continue;}
    const ls=leaves(n.parameters).filter(([p])=>!/url|uri|auth|header|token|key/i.test(p));
    console.log(JSON.stringify({node:name,type:n.type,params:ls.map(([p,v])=>({path:p.replace(/\.\d+\./g,".#."),expr:v.startsWith("="),name:/\.name$/.test(p)?v.slice(0,40):undefined,...(v.startsWith("=")?{refs:flags(v).fieldRefs,nodes:flags(v).nodeRefs,hashLit:v.includes("#"),newline:/\\n|\n/.test(v)}:{})}))}));
  }
}
