// Read-only: summarize today's quiz + publisher executions (node status, errors, YouTube video id). No writes.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/",key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error("GET HTTP "+r.status);return r.json();}
const mask=s=>String(s).replace(/https?:\/\/[^\s'"`]+/g,"<url>").replace(/[A-Za-z0-9_-]{24,}/g,"<id>").slice(0,300);
for(const wf of ["UyXSFUjWdkjuqK1p","nB10Ub0ZIxCe5gHI"]){
  const list=await get(`executions?workflowId=${wf}&limit=4`);
  for(const e of list.data){
    if(!e.startedAt||e.startedAt<"2026-12-16T10:00")continue;
    console.log("WF",wf,"EXEC",e.id,e.status,e.mode,e.startedAt,e.stoppedAt);
    const d=await get(`executions/${e.id}?includeData=true`);
    const rd=d.data?.resultData||{};
    if(rd.error)console.log("  ERROR",mask(rd.error.message),"node",rd.error.node?.name);
    for(const [name,runs] of Object.entries(rd.runData||{})){
      const r=runs[runs.length-1];const out=r.data?.main?.[0]?.[0]?.json||{};
      if(/YouTube Upload|Archive MP4|Verify Permanent/.test(name)){const flat=JSON.stringify(out);console.log("  KEYS",name,Object.keys(out).slice(0,30).join(","));const m=flat.match(/"(?:id|videoId|youtubeVideoId|youtubeId)":"([A-Za-z0-9_-]{11})"/);if(m)console.log("  YT_ID",m[1]);const h=flat.match(/https?:\/\/([a-z0-9.-]+)\//i);if(h)console.log("  HOST",h[1]);}
      const vid=[out.id,out.videoId,out.youtubeVideoId].find(v=>typeof v==="string"&&/^[A-Za-z0-9_-]{11}$/.test(v));
      console.log("  NODE",name,"|",r.executionStatus||"",r.error?("ERR "+mask(r.error.message)):"",vid?("VIDEO "+vid):"",out.status?("status "+mask(out.status)):"");
    }
  }
}
