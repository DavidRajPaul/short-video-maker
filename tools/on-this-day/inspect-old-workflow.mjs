// Read-only: lists n8n workflows and summarizes any On This Day / history workflow.
// Prints no credential ids, tokens, URLs with secrets or personal data.
const key = process.env.N8N_API_KEY;
if (!key) throw Error('N8N_API_KEY is unavailable');
const root = 'https://meetdavidraj7.n8n-wsk.com/api/v1/';
async function get(path) {
  const r = await fetch(root + path, { headers: { 'X-N8N-API-KEY': key }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Error('n8n read HTTP ' + r.status);
  return r.json();
}
const scrub = (s) => String(s ?? '')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
  .replace(/https?:\/\/[^\s"'`]+/g, (u) => { try { const x = new URL(u); return x.origin + x.pathname; } catch { return '[url]'; } })
  .replace(/(key|token|secret|password|authorization|bearer)\s*[:=]\s*['"]?[^\s'",}]+/gi, '$1=[redacted]')
  .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]');
let all = [], cursor;
do {
  const page = await get('workflows?limit=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
  all = all.concat(page.data ?? []);
  cursor = page.nextCursor;
} while (cursor);
console.log('WORKFLOWS', all.length);
for (const w of all) console.log(JSON.stringify({ id: w.id, name: scrub(w.name), active: w.active, updatedAt: w.updatedAt }));
const match = all.filter((w) => /on.?this.?day|otd|history/i.test(w.name ?? ''));
for (const s of match) {
  const w = await get('workflows/' + s.id);
  console.log('\n=== WORKFLOW', w.id, scrub(w.name), 'active=' + w.active, 'tz=' + (w.settings?.timezone ?? null));
  for (const n of w.nodes ?? []) {
    const creds = Object.entries(n.credentials ?? {}).map(([t, c]) => t + ':' + scrub(c?.name));
    console.log('\n--- NODE', JSON.stringify({ name: scrub(n.name), type: n.type, disabled: !!n.disabled, creds }));
    const p = n.parameters ?? {};
    if (n.type.includes('scheduleTrigger') || n.type.includes('cron')) console.log('SCHEDULE', scrub(JSON.stringify(p)));
    else {
      const text = scrub(JSON.stringify(p));
      console.log('PARAMS', text.length > 2500 ? text.slice(0, 2500) + ' …[' + text.length + ' chars]' : text);
    }
  }
  const conns = Object.entries(w.connections ?? {}).map(([from, c]) => scrub(from) + ' -> ' + (c.main ?? []).flat().map((x) => scrub(x?.node)).join(', '));
  console.log('\nFLOW\n' + conns.join('\n'));
  try {
    const ex = await get('executions?workflowId=' + w.id + '&limit=10&includeData=false');
    for (const e of ex.data ?? []) console.log('EXEC', JSON.stringify({ status: e.status, startedAt: e.startedAt, mode: e.mode }));
  } catch (e) { console.log('EXEC unavailable', e.message); }
}
