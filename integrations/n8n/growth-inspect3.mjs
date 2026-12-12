// Read-only. Where titles, cover titles and descriptions come from. Prints only names and yes/no flags.
const root="https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const get=async id=>{const r=await fetch(root+id,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("HTTP "+r.status);return r.json();};
const t=(re,s)=>re.test(s);
const flags=s=>({
  titleFromTitle:t(/(?<![A-Za-z_])title\s*[:=][^;\n]*\.title\b/,s),titleFromShort:t(/(?<![A-Za-z_])title\s*[:=][^;\n]*short_title/,s),titleFromCover:t(/(?<![A-Za-z_])title\s*[:=][^;\n]*coverTitle/,s),
  coverFromTitle:t(/coverTitle\s*[:=][^;\n]*(?<![A-Za-z_])title\b/,s),coverFromShort:t(/coverTitle\s*[:=][^;\n]*short_title/,s),coverFromCover:t(/coverTitle\s*[:=][^;\n]*coverTitle/,s),
  coverLimited:t(/coverTitle[\s\S]{0,240}(\.slice\(|\.substring\(|length\s*[<>]=?|maxChars|maxWords)/,s),
  titleLimited:t(/(?<![A-Za-z_])title[\s\S]{0,200}(\.slice\(|length\s*[<>]=?|max)/,s),
  descFromDescription:t(/description\s*[:=][^;\n]*description/,s),
  quotedMorning:t(/['"`]morning['"`]/,s),quotedEvening:t(/['"`]evening['"`]/,s),
  formatKey:t(/\bformat\s*[:=]/,s),
  allRefs:[...new Set([...s.matchAll(/\$\(\s*['"]([^'"]+)['"]\s*\)|\$node\[\s*['"]([^'"]+)['"]\s*\]|\$items\(\s*['"]([^'"]+)['"]/g)].map(m=>m[1]||m[2]||m[3]))],
  jsonFields:[...new Set([...s.matchAll(/json(?:\?)?\.([A-Za-z_]+)/g)].map(m=>m[1]))].slice(0,30)
});
function leaves(o,p="",out=[]){if(typeof o==="string")out.push([p,o]);else if(o&&typeof o==="object")for(const [k,v] of Object.entries(o))leaves(v,p?p+"."+k:k,out);return out;}
const want={daily:["Init Config","Parse Script","Build Movie Payload","Map Script to Expressive Adapter","Expressive Narration Adapter","Validate and Apply Narration","Prepare YouTube Data","IG Create Container","FB Reel Build Finish Payload","Build Combined Email","Prepare Published Video Row"],evening:["Format Accepted Script","Build Movie Payload","Map Script to Expressive Adapter","Expressive Narration Adapter","Validate and Apply Narration"]};
for(const [label,id] of [["daily","TCMiKoaj2xkNvK1L"],["evening","SULIT6FziuqHYS1G"]]){
  const w=await get(id);const nodes=(w.activeVersion||w).nodes;console.log("### "+label);
  for(const name of want[label]){const n=nodes.find(x=>x.name===name);if(!n){console.log(name,"MISSING");continue;}
    if(typeof n.parameters?.jsCode==="string"){console.log(JSON.stringify({node:name,...flags(n.parameters.jsCode)}));continue;}
    const ls=leaves(n.parameters).filter(([p,v])=>v.startsWith("=")&&!/auth|token|key/i.test(p));
    const names=leaves(n.parameters).filter(([p])=>/\.name$/.test(p)).map(([,v])=>v.slice(0,30));
    console.log(JSON.stringify({node:name,names,exprs:ls.map(([p,v])=>({path:p.replace(/\.\d+\./g,".#."),...flags(v)}))}));}
}
