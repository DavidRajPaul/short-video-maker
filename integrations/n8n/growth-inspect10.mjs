// Read-only: which fields the 1 PM run hands to the countdown (keys and value types only; dates, numbers and booleans shown).
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";const key=process.env.N8N_API_KEY;
const api=async p=>{const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key}});if(!r.ok)throw Error(p.split("?")[0]+" "+r.status);return r.json();};
const show=v=>typeof v==="string"?(/^\d{4}-\d\d-\d\d/.test(v)?v:"string("+v.length+")"):typeof v==="object"&&v?(Array.isArray(v)?"array("+v.length+")":"object{"+Object.keys(v).join(",")+"}"):v;
const d=await api("executions/2647?includeData=true");const rd=d.data.resultData.runData;
const t=rd["When called by afternoon quote"]?.[0]?.data?.main?.[0]||[];
console.log(JSON.stringify({items:t.length,fields:Object.fromEntries(Object.entries(t[0]?.json||{}).map(([k,v])=>[k,show(v)]))}));
const ch=rd["Choose Unused Verified Puzzle"]?.[0]?.data?.main?.[0]?.[0]?.json||{};
console.log(JSON.stringify({chooseOut:Object.fromEntries(Object.entries(ch).map(([k,v])=>[k,show(v)]))}));
const w=await api("workflows/lw6IvbrIW71nU1nO");console.log(JSON.stringify({timezone:w.settings?.timezone??null,activeVersion:w.activeVersionId}));
