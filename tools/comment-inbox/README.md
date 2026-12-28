# Grace comment inbox

Push to branch `grace/comment-inbox-2026-12-27` runs `run.mjs`:

- Read mode (default): n8n workflow "Grace Comment Inbox (manual, Claude)" is switched on for one call, lists recent YouTube, Facebook and Instagram comments, then is switched off again.
- Reply mode: only when `approved-replies.json` has `"approved": true`. Posts each listed reply once. Replies are approved by the channel owner before this file is committed.

The report is sealed with `report-key.pub.pem` because Actions logs are public.
