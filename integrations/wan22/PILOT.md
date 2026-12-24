# Wan2.2 pilot: three bounded renders

Status: **not run**. No verified Wan2.2 output exists yet. Tests and `probe` are not renders.

Run only when David asks, on a machine that passes `python3 wan22.py probe`. Run one scene at a time, review it, then decide on the next. Stop at the first failure and report it; do not retry, switch backend or change seed without asking.

Set these first:

```sh
export WAN_REPO=/path/to/Wan2.2 WAN_CKPT=/path/to/Wan2.2-TI2V-5B WAN_PY=/path/to/wan-env/bin/python
```

Each preview is 49 frames (about 2 seconds at 24 fps). Only after a preview passes review, repeat with `--frames 121` (about 5 seconds) and a new output name.

**1. Candle, locked camera (portrait, text-to-video)**

```sh
python3 wan22.py local --repo "$WAN_REPO" --checkpoint "$WAN_CKPT" --python "$WAN_PY" \
  --size '704*1280' --frames 49 --seed 42 --output candle-preview.mp4 \
  --prompt 'Static locked-off tripod shot. A single lit beeswax candle on a dark wooden table, the flame flickering gently, warm light moving softly on a plain wall behind. No people, no text. The camera does not move.'
```

**2. Atmosphere (landscape, text-to-video)**

```sh
python3 wan22.py local --repo "$WAN_REPO" --checkpoint "$WAN_CKPT" --python "$WAN_PY" \
  --size '1280*704' --frames 49 --seed 42 --output dawn-preview.mp4 \
  --prompt 'Static wide shot of misty hills at dawn. Thin fog drifts slowly between the ridges and soft golden light grows on the horizon. No people, no buildings, no text. The camera does not move.'
```

**3. 2D illustration, subtle motion (portrait, image-to-video)**

Use an image David has approved for this run. The output follows the image's aspect ratio.

```sh
python3 wan22.py local --repo "$WAN_REPO" --checkpoint "$WAN_CKPT" --python "$WAN_PY" \
  --size '704*1280' --frames 49 --seed 42 --image /path/to/approved-illustration.png \
  --output illustration-preview.mp4 \
  --prompt 'The same flat 2D illustration, unchanged drawing style. Only a slight breeze moves the hair and cloth. Faces, hands and background stay still. The camera does not move.'
```

## Review (watch the clip, then step through frames)

`ffmpeg -i candle-preview.mp4 -vf "fps=6,scale=320:-1,tile=4x4" -frames:v 1 candle-sheet.png`

| Check | Fail if |
|---|---|
| Continuity | objects appear, vanish or change shape |
| Flicker | brightness or texture pulses between frames (the candle's own flicker is fine) |
| Camera | any pan, zoom or drift |
| Anatomy | extra or merged fingers or limbs |
| Faces | identity or expression drifts |
| Text | any letters or letter-like marks |
| Style (scene 3) | the drawing turns photographic or the line work changes |

Record the manifest, the result of each check and any error text. Add lettering, narration, music and final editing later, outside this tool.
