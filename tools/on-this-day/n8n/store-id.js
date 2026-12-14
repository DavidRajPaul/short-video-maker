const id = $json.videoId || $json.id;
if (!id) return [{ json: { failed: true, reason: "Renderer returned no video id" } }];
return [{ json: { failed: false, videoId: id, renderChecks: 0 } }];
