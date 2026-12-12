// Read-only: which nodes publish the morning title, and do they read it after the title fix?
// Prints node names and booleans only. Changes nothing.
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const r=await fetch("https://meetdavidraj7.n8n-wsk.com/api/v1/workflows/TCMiKoaj2xkNvK1L",{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error("read failed "+r.status);
const w=await r.json();const g=w.activeVersion??w;
const out={};for(const [from,c] of Object.entries(g.connections))for(const arr of Object.values(c))for(const list of arr)for(const x of list??[])(out[from]??=[]).push(x.node);
const down=new Set(),q=["Map Script to Expressive Adapter"];while(q.length){const n=q.shift();for(const m of out[n]??[])if(!down.has(m)){down.add(m);q.push(m);}}
for(const n of g.nodes){
  const s=JSON.stringify(n.parameters??{});if(!s.includes("short_title"))continue;
  const refs=[...new Set([...s.matchAll(/\$\(\\?['"]([^'"\\]+)\\?['"]\)/g),...s.matchAll(/\$node\[\\?['"]([^'"\\]+)\\?['"]\]/g)].map(m=>m[1]))];
  console.log(JSON.stringify({node:n.name,afterTitleFix:down.has(n.name),readsFromNodes:refs,readsCurrentItem:/\$json\b|\$input\b|item\.json/.test(s)}));
}
