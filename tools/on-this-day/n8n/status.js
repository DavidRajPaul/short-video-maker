const raw = $json.data ?? $json;
let p = {};
try { p = typeof raw === "string" ? JSON.parse(raw) : raw || {}; } catch (e) { p = { status: "processing" }; }
const prev = $("Wait For Render").item.json;
const checks = Number(prev.renderChecks || 0) + 1;
const status = String(p.status || "processing").toLowerCase();
const failed = ["failed", "error", "cancelled", "canceled"].includes(status) || checks >= 20;
return [{ json: { status: failed ? "failed" : status, renderChecks: checks, videoId: $("Store Video ID").first().json.videoId, reason: failed ? "Render failed or timed out after " + checks + " checks" : "" } }];
