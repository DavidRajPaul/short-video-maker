// Read-only. Comparison operators and numbers in the evening validators' checks. No code text printed.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const r=await fetch(base+"workflows/SULIT6FziuqHYS1G",{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error("HTTP "+r.status);
const w=await r.json();const nodes=(w.activeVersion||w).nodes;
for(const name of ["Validate Gemini","Build Movie Payload"]){
  const c=nodes.find(n=>n.name===name)?.parameters?.jsCode||"";const lines=c.split("\n");
  lines.forEach((l,i)=>{if(!/hashtag|storyboard|scenes|length\s*[<>!=]/i.test(l))return;
    const cmp=[...l.matchAll(/([A-Za-z_.]*(?:hashtags|scenes|storyboard|length)[A-Za-z_.]*)\s*(===|!==|==|!=|<=|>=|<|>)\s*(\d+)/gi)].map(m=>m[1].split(".").slice(-2).join(".")+" "+m[2]+" "+m[3]);
    const reason=(l.match(/['"`]([A-Za-z ]{6,60})['"`]/)||[])[1];
    console.log(JSON.stringify({node:name,line:i+1,cmp,reason:reason||null}));});
}
