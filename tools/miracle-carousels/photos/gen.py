"""Generate realistic illustration photos for one miracle story with FLUX.1-schnell (open weights,
Apache 2.0) through the free Pollinations image service. No faces of the real people: hands,
rooms, objects and places only. Writes photos/<slug>/slide-NN.jpg."""
import json, os, sys, time, urllib.parse, urllib.request
spec = json.load(open(sys.argv[1]))
slug = spec["slug"]; out = os.path.join("photos-out", slug); os.makedirs(out, exist_ok=True)
STYLE = ", cinematic realistic photograph, natural light, sharp focus, high detail, 35mm lens, shallow depth of field, no text, no watermark, no logo"
for i, p in enumerate(spec["prompts"], 1):
    q = urllib.parse.quote(p + STYLE)
    url = f"https://image.pollinations.ai/prompt/{q}?width=1080&height=1352&model=flux&nologo=true&seed={spec.get('seed',7)+i}"
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "carousel-art/1.0"}), timeout=180) as r:
                data = r.read()
            if len(data) > 20000:
                open(os.path.join(out, f"slide-{i:02d}.jpg"), "wb").write(data); print("ok", i, len(data), flush=True); break
            print("small", i, len(data), flush=True)
        except Exception as e:
            print("retry", i, attempt, str(e)[:120], flush=True)
        time.sleep(20 + attempt * 15)
    time.sleep(8)
