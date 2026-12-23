# Grace — Instagram Miracles Carousel (preview only)

This draft is isolated from all live video workflows. Do not merge or activate until David approves the rendered visual preview and integration evidence.

## Operating contract

- Instagram only; 7 JPEGs, each 1080x1350, sRGB, under 8 MB; actual Grace logo, no generated text or logos.
- Start 2026-12-16, every two calendar days in Asia/Kolkata; prepare at 06:00, publish at 12:00 after explicit activation. If the start is missed, resume with episode 1 on the next approved date, never backfill multiple posts.
- Storytelling sequence: hook, setting, problem, instruction, obedience, miracle, reflection/CTA. Verify every KJV quotation against a trusted KJV source. Avoid invented dialogue, exaggerated promises or theological controversy. Candidate order after episode 1 requires Gospel harmony review (order is not universally agreed).
- Original scene-specific art; same character sheet/wardrobe throughout each episode; verify six stone waterpots in episode 1; no modern artifacts. Generate image-only artwork, overlay typography and real logo deterministically. No use of unlicensed images. No spending beyond existing approved capacity.
- Natural keywords and descriptive alt text where supported. Clearly disclose AI-assisted illustrations as appropriate.
- Keep all credentials in n8n credentials/secret storage, never here. Use existing renderer and Meta account only after verifying authorization.

## Integration plan and release gates

1. Create a separate inactive n8n workflow. Manual preview trigger, then calendar schedule in Asia/Kolkata. Run the preview module against the checked-in episode data; use persistent episode ledger with unique episode ID and atomic claim/lease. A date guard uses calendar-day parity, not day-of-month cron.
2. Confirm an authorized image API, quotas and licensing for 7 images per episode; use reference-conditioned artwork where supported; hold on poor quality or insufficient quota. ChatGPT Plus is not an image API credential. No paid fallback without approval.
3. Implement renderer with seven deterministic ordered JPEGs, logo, safe margins, no clipped text. Verify all files decode, image dimensions, text and scene consistency; produce phone-readable preview. Persist script/art/final images privately.
4. Verify existing Meta Instagram professional account and token scopes using read-only calls; use short-lived HTTPS image URLs accessible to Meta; do not put tokens into URLs/logs. At publishing time create IMAGE carousel-child containers, poll to ready, create CAROUSEL parent with ordered child IDs, poll to ready, then publish once. Check current Meta API version and limits before integration. No publish in preview mode.
5. Persist parent container ID before publishing, reconcile media ID and post permalink afterwards. On timeout/ambiguous publish result do not blindly retry: reconcile through container/media listing and episode marker or hold for investigation. Advance only after confirmed publication. Retry transient generation/render/container failures with bounded backoff. No duplicate posts.
6. Test preview generation, missing image, bad text, wrong date, interrupted generation, ambiguous publish, duplicate run, quota failure, and permission failure. Confirm no impact on video schedules.
7. Obtain David's final visual approval and technical review; only then enable explicit live flag and activate n8n. Extend existing watchdog to Instagram carousel at 12:00 IST on eligible dates; reconcile actual post IDs; track saves, shares, reach and follows for 14 days.

## Local preview tool

Run from repository root with Node 20+:
```
node carousel/preview.mjs 2026-12-16
node --test carousel/preview.test.mjs
```
The tool returns a deterministic prompt manifest only, not images and not a publishing integration. It fails closed if live mode is enabled. No external API calls, credentials or posting.

## Current status

Episode 1 script and prompt manifest are drafted. Image provider, actual artwork, renderer integration, persistent ledger, n8n import and Meta read-only validation remain unverified. This is not production-ready.
