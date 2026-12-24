# Wan2.2 bridge for ChatGPT Work/Codex and Claude Code

A local-first CLI, not a ChatGPT app connector or MCP server. In **ChatGPT Work/Codex** or **Claude Code**, open this folder and ask the coding agent to run `python3 wan22.py probe`. Use Python 3.11+ and FFmpeg/ffprobe. Neither agent should install dependencies, get a checkpoint, rent a machine, upload media, or publish without a separate request.

```sh
python3 wan22.py probe
python3 -m unittest -v
```

## Local inference (preferred)

Requires an existing trusted checkout of [official Wan2.2](https://github.com/Wan-Video/Wan2.2), its installed Python/CUDA environment, local TI2V-5B checkpoint, a single NVIDIA GPU with about 24 GB VRAM and sufficient free system RAM/disk. GPU detection is preliminary, not a CUDA/inference test. Check free VRAM on the selected GPU and inspect the official checkout/environment before execution; this runs its Python as your user.

```sh
python3 wan22.py local \
  --repo /path/to/Wan2.2 --checkpoint /path/to/Wan2.2-TI2V-5B \
  --python /path/to/wan-env/bin/python --size '704*1280' --frames 121 --seed 42 \
  --image /path/to/first-frame.png --prompt 'A locked-off shot; a curtain moves slightly in the breeze.' \
  --output first-preview.mp4
```

Omit `--image` for text-to-video. Local image-to-video has a first-frame input, not a last-frame control. Landscape: `--size '1280*704'`. Choose a 4n+1 frame count (5–121). The wrapper checks the known official weight file sizes and CUDA in the selected Python environment, enables CPU offload, forces offline Hugging Face/Transformers mode, and never enables upstream prompt extension. The official full 5B download is about 34.2 GB; the full I2V-A14B download is about 126.2 GB. No checkpoint is downloaded by this bridge. Avoid unrelated jobs on the same GPU. The currently tested Dot computer has no NVIDIA GPU; no real inference was run there.

## Optional community first/last-frame demo

Only when David requests a particular **public** demo submission using two explicitly shareable images and a shareable prompt, and the optional trusted `gradio_client` is already installed. Do **not** send private artwork, people’s personal data, credentials, unpublished client assets, or output from the local queue. The images and prompt are sent to a third-party Hugging Face Space, which may retain them. This is not a free quota guarantee, a fallback, or the same model as local TI2V-5B. The initial synthetic live attempt returned an error; only the simulated client path is verified.

```sh
python3 wan22.py demo --allow-public-demo --start public-start.png --end public-end.png \
  --prompt 'Move slowly between these two scenes.' --seconds 2.1 --output demo-preview.mp4
```

Space: [multimodalart/wan-2-2-first-last-frame](https://huggingface.co/spaces/multimodalart/wan-2-2-first-last-frame). No automated repeat submissions, fallback, billing integration, or publishing. Successful runs produce a verified MP4 and adjacent JSON manifest (backend, model, seed, requested settings, dimensions, frame count, duration, and SHA-256). The manifest intentionally excludes image paths and prompt text. Always watch the preview and inspect hands, faces, temporal consistency, and framing before considering publication.
