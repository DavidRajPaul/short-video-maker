// Read-only audit of the 4 PM Bible Brain Teaser and the shared publisher (no writes).
// Prints node names/types, schedule, settings flags and execution outcomes with redacted error text.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/";
const key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const QUIZ="nB10Ub0ZIxCe5gHI",PUB="UyXSFUjWdkjuqK1p",ALERTS_NAME="Grace In A Minute | Missed Post Alerts";
const red=s=>String(s??"").replace(/\S+@\S+/g,"<email>").replace(/https?:\/\/\S+/g,"<url>").replace(/[A-Za-z0-9_\-]{28,}/g,"<long>").slice(0,500);
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("GET "+p.split("?")[0].replace(/[A-Za-z0-9]{12,}/g,"<id>")+" HTTP "+r.status);return r.json();}
const log=o=>console.log(JSON.stringify(o));
async function describe(id,label){
  const w=await get("workflows/"+id);
  log({label,name:w.name,active:w.active,draftDiffersFromActive:w.versionId!==w.activeVersionId,settings:{timezone:w.settings?.timezone,errorWorkflowSet:Boolean(w.settings?.errorWorkflow),saveDataErrorExecution:w.settings?.saveDataErrorExecution,saveDataSuccessExecution:w.settings?.saveDataSuccessExecution,executionTimeout:w.settings?.executionTimeout},nodeCount:w.nodes.length});
  const g=w.activeVersion?.nodes?w.activeVersion:w;
  for(const n of g.nodes){
    const o={label,node:n.name,type:n.type.replace("n8n-nodes-base.",""),disabled:n.disabled||undefined,retryOnFail:n.retryOnFail||undefined,maxTries:n.maxTries,onError:n.onError,continueOnFail:n.continueOnFail||undefined,next:(g.connections[n.name]?.main||[]).map(b=>(b||[]).map(c=>c.node))};
    if(n.type.includes("scheduleTrigger"))o.rule=n.parameters?.rule;
    if(n.type.includes("wait"))o.wait={amount:n.parameters?.amount,unit:n.parameters?.unit};
    log(o);
  }
  return {w,g};
}
async function execs(id,label,since){
  let cursor,out=[];
  for(let i=0;i<10;i++){const r=await get("executions?workflowId="+id+"&limit=100&includeData=false"+(cursor?"&cursor="+encodeURIComponent(cursor):""));out.push(...(r.data||[]));cursor=r.nextCursor;if(!cursor||out.some(e=>String(e.startedAt)<since))break;}
  out=out.filter(e=>String(e.startedAt)>=since);
  log({label,executionCount:out.length,oldest:out.at(-1)?.startedAt??null});
  for(const e of out.reverse()){
    const s={label,id:String(e.id),status:e.status,mode:e.mode,startedAt:e.startedAt,stoppedAt:e.stoppedAt,retryOf:e.retryOf??undefined};
    try{
      const d=await get("executions/"+encodeURIComponent(e.id)+"?includeData=true");
      const rd=d.data?.resultData??{};const err=rd.error;
      s.lastNode=rd.lastNodeExecuted;
      if(err)s.error=red([err.message,err.description].filter(Boolean).join(" | "));
      const run=rd.runData??{};
      s.nodes=Object.entries(run).map(([name,entries])=>{const errs=(entries||[]).filter(x=>x.error);const items=(entries||[]).map(x=>{const m=x.data?.main;return Array.isArray(m)?m.map(b=>(b||[]).length):null;});return {n:name,runs:(entries||[]).length,items,err:errs.length?red(errs[0].error?.message+" "+(errs[0].error?.description||"")):undefined};});
      // Node errors captured as item output (continueOnFail) — surface their messages.
      const itemErrs=[];for(const [name,entries] of Object.entries(run))for(const x of entries||[])for(const b of (x.data?.main||[]))for(const it of (b||[]))if(it?.json?.error)itemErrs.push({n:name,e:red(typeof it.json.error==="string"?it.json.error:JSON.stringify(it.json.error))});
      if(itemErrs.length)s.itemErrors=itemErrs.slice(0,8);
    }catch(x){s.detail="unavailable "+red(x.message);}
    log(s);
  }
}
const since=process.env.SINCE||"2026-11-28T00:00:00";
await describe(QUIZ,"quiz");
await execs(QUIZ,"quiz",since);
await describe(PUB,"publisher");
await execs(PUB,"publisher",since);
const al=(await get("workflows?name="+encodeURIComponent(ALERTS_NAME))).data?.[0];
if(al){await describe(al.id,"alerts");await execs(al.id,"alerts","2026-12-12T00:00:00");}
log({done:true});
