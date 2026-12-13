// Read only: node names per Google credential in active workflows. No secrets.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const r=await fetch(base+"workflows?limit=250&active=true",{headers:{"X-N8N-API-KEY":key}});const wfs=(await r.json()).data||[];
for(const w of wfs)for(const n of w.nodes||[])for(const [t,c] of Object.entries(n.credentials||{}))if(/^GraceInAMinute - (Gmail|YouTube|Google Sheets)$/.test(c.name||""))console.log(JSON.stringify({cred:c.name,wf:w.name,node:n.name,disabled:!!n.disabled}));
