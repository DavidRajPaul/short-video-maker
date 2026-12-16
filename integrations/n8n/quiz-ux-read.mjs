// Read-only: print the quiz picker code (bank line removed, long ids masked) so the card fields can be added safely. No writes.
const base="https://meetdavidraj7.n8n-wsk.com/api/v1/",key=process.env.N8N_API_KEY;if(!key)throw Error("n8n credential unavailable");
const QUIZ="nB10Ub0ZIxCe5gHI";
async function get(p){const r=await fetch(base+p,{headers:{"X-N8N-API-KEY":key},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("GET HTTP "+r.status);return r.json();}
const w=await get("workflows/"+QUIZ);
const g=w.activeVersion?.nodes?w.activeVersion:w;
console.log(JSON.stringify({versionId:w.versionId,activeVersionId:w.activeVersionId,updatedAt:w.updatedAt}));
const code=g.nodes.find(n=>n.name==="Choose Unused Verified Puzzle").parameters.jsCode;
const mask=s=>s.replace(/[A-Za-z0-9_-]{24,}/g,"<id>").replace(/https?:\/\/[^\s'"`]+/g,"<url>");
console.log("ACTIVE_HAS_PAPER",code.includes('design:"paper"'),"HAS_CARD_LINES",code.includes("cardDifficulty"),"DRAFT_EQUALS_ACTIVE",w.versionId===w.activeVersionId);
