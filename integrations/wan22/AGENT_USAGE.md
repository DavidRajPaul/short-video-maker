# Agent guidance: Wan2.2 bridge

For ChatGPT Work/Codex and Claude Code. Invoke only for a user-requested Wan2.2 feasibility check or a specific approved render. This is a shared CLI, not a live MCP or publishing integration.

1. Run `python3 wan22.py probe` in this directory. If no NVIDIA GPU with about 24 GB is detected, stop the local path and report it; do not download weights, install packages, switch providers, or rent compute. The official TI2V-5B file total is about 34 GB; the checked Dot had 19 GiB free, 9.7 GiB RAM and no CUDA GPU. The full official I2V-A14B checkpoint is about 126 GB.
2. If the user requested a local render and the already provisioned environment is suitable, use the README's `local` command with exact authorized inputs, a new output path, and an explicit seed. Review the official checkout and confirm there is enough disk space and available GPU memory first.
3. The third-party demo is not a fallback. Use it only if explicitly requested for that run with public-safe prompt and frames, passing `--allow-public-demo`. If unavailable, report the failure; no retries, credentials, private uploads, or paid services.
4. Results are private draft artifacts. Verify the manifest and watch the output for continuity, anatomy and first/last-frame behavior before delivery. Never publish automatically or claim live inference from tests/probe alone. Use `python3 -m unittest -v` for offline regression checks.
