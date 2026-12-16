"""Write miracle/manifest.json for the media branch. Media URLs are pinned to a commit SHA.

python3 build_manifest.py <daily_dir> <media_commit_sha> <out_json>
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "stories"))
import stories as S  # noqa: E402

daily, sha, out = sys.argv[1], sys.argv[2], sys.argv[3]
assert re.fullmatch(r"[0-9a-f]{40}", sha)
base = f"https://raw.githubusercontent.com/DavidRajPaul/short-video-maker/{sha}/miracle"
items = []
for n, st in enumerate(S.STORIES, 1):
    folder = f"{n:02d}-{st['slug']}"
    d = os.path.join(daily, folder)
    cap = open(os.path.join(d, "caption.txt")).read().strip()
    yt = json.load(open(os.path.join(d, "youtube.json")))
    assert len(cap) <= 2200 and cap.count("#") <= 30, folder
    assert 8 <= len(yt["title"]) <= 100, folder
    items.append({
        "n": n,
        "contentId": f"miracle-{st['slug']}",
        "title": st["title"],
        "slides": [f"{base}/{folder}/slide-{i:02d}.jpg" for i in range(1, 11)],
        "short": f"{base}/{folder}/short.mp4",
        "preview": f"{base}/{folder}/preview-all-slides.jpg",
        "caption": cap,
        "yt": {"title": yt["title"], "description": yt["description"][:4900], "tagsCsv": ",".join(yt["tags"])},
    })
json.dump({"version": 1, "mediaCommit": sha, "stories": items}, open(out, "w"), indent=1, ensure_ascii=False)
print(len(items), "stories")
