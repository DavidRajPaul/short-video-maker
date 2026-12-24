---
name: wan22-render
description: Runs the shared Wan2.2 video CLI in integrations/wan22 for a feasibility check or one approved test clip. Use only when the user explicitly asks for Wan2.2 or Wan in this request. Never use for ordinary video, Shorts, Reels, scheduled posts or publishing work.
---

# Wan2.2 render (experimental, on request only)

This skill only points to the CLI that ChatGPT and Claude share. Do not copy it or write a second one.

1. Read `integrations/wan22/AGENT_USAGE.md` and follow it. If this file disagrees with it, the stricter rule wins.
2. From `integrations/wan22`, run `python3 wan22.py probe`.
3. If `local_24gb_class_detected` is false, stop. Report the detected GPU and that nothing was rendered. Do not download weights, install packages, rent compute, use a paid API or fall back to the public demo.
4. If it is true, confirm that the checkout, checkpoint, Python environment and any input image are ones the user approved. Then use the commands in `PILOT.md`, one short preview at a time.
5. Watch the output and complete the review table in `PILOT.md`. Report the manifest values as written. Call it a render only if a real MP4 and manifest came from the `local` command on a real GPU.

Leave alone: n8n schedules, Shared Publisher, the Railway renderer, Small Moments, HandDrawnHope, credentials, and the merge state of PR #63. Never publish the output or make a scheduled job depend on this tool.
