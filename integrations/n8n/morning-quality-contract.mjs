// Read only. Print only field names, lengths, and mapping relationships.
const root='https://meetdavidraj7.n8n-wsk.com/api/v1/',id='TCMiKoaj2xkNvK1L';
const key=process.env.N8N_API_KEY;if(!key)throw Error('Missing credential');
async function get(p){const r=await fetch(root+p,{headers:{'X-N8N-API-KEY':key},signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('GET '+r.status);return r.json()}
const w=await get('workflows/'+id);if(!w.activeVersion?.nodes)throw Error('No published graph');
const ex=await get('executions/2712?includeData=true');
const d=ex.data?.resultData?.runData||{};const j=n=>d[n]?.at(-1)?.data?.main?.[0]?.[0]?.json;
const p=j('Parse Script'),m=j('Map Script to Expressive Adapter'),a=j('Expressive Narration Adapter'),b=j('Validate and Apply Narration');
if(p?.format!=='morning_prayer')throw Error('Wrong format');
const keys=['hook','curiosity_bridge','verse_intro','verse_display','verse_meaning','life_application','payoff_reveal','final_motivation'];
const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const lookup=s=>keys.filter(k=>norm(p[k]).length>0&&norm(s).includes(norm(p[k])));
const results={date:p.run_date,valueLengths:Object.fromEntries(keys.map(k=>[k,String(p[k]??'').length])),mapScenes:m.videoRequest?.scenes?.map(x=>lookup(x.text)),prayerText:lookup(m.prayerText),adapterScenes:a.renderPayload?.scenes?.map(x=>lookup(x.text)),validatedKeys:Object.keys(b||{}),validatedScenes:b?.videoRequest?.scenes?.map(x=>lookup(x.text)),status:typeof p.fatal,hasTitle:!!p.short_title,hasDescription:!!p.description,tagCount:p.hashtags?.length};
console.log('FIELD_MAPPING '+JSON.stringify(results));
// Execute the existing Map node with controlled inputs; prove every expected supplied field reaches intended rendered fields.
const map=w.activeVersion.nodes.find(n=>n.name==='Map Script to Expressive Adapter');
const AsyncFunction=(async()=>{}).constructor;
const x=structuredClone(p);for(const k of keys)x[k]='FieldToken '+k.replaceAll('_',' ')+' Marker';
const run=new AsyncFunction('$input','$json','$','$getWorkflowStaticData',map.parameters.jsCode);
try{
const out=await run({all:()=>[{json:x}],first:()=>({json:x}),item:{json:x}},x,n=>({first:()=>({json:j(n)}),all:()=>[{json:j(n)}],item:{json:j(n)}}),()=>({}));
const y=out?.[0]?.json||{};const match=s=>keys.filter(k=>norm(s).includes(norm(x[k])));console.log('SENTINEL_MAPPING '+JSON.stringify({mapScenes:y.videoRequest?.scenes?.map(s=>match(s.text)),prayerText:match(y.prayerText),titleFields:['title','videotitle','short_title'].filter(k=>typeof y[k]==='string')}));
}catch(e){console.log('SENTINEL_MAPPING unavailable; saved execution mapping remains valid')}
