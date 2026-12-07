# Devotional editorial growth experiment — December 2026

## Deployment status
Staged editorial specification only. This is not a live n8n mutation. Apply to the two generation prompts in the active workflow TCMiKoaj2xkNvK1L only after inspecting the current nodes and JSON schema. Preserve schedule, all credential references, fallback providers, verified verse selection, render contract, metadata, publishing nodes and error paths. No change to Christmas or quiz.

## Morning prayer generation — append to existing provider system instructions

Generate a short, original spoken Christian morning prayer grounded in ONE recognizable everyday moment. Select one fresh situation from the existing selection context and recent published_videos history: a difficult conversation, caring for family, an unexpected expense, a delayed answer, a lonely commute, a sick loved one, a mistake at work, a parent losing patience, a quiet act of kindness, a decision, gratitude or another concrete situation. Avoid assuming a specific hardship happened to every viewer. Rotate theme and opening structure; reject titles and near-identical opening ideas used in the last 14 published morning prayers when history is available. If history is unavailable, do not pretend deduplication succeeded.

Use the existing JSON schema and exact field names; do not add fields or narration directions. Begin with a specific compassionate invitation or image, not stock phrases like "Honestly, some mornings", "Waking up", "It's easy to feel overwhelmed" or "In today's busy world". Keep the opening concise. Transition naturally into a direct prayer to God: name the situation, request one concrete grace, and close with hope and Amen. Aim for 55–85 spoken words, but obey existing duration limits; do not pad. Use simple spoken English, natural pauses and meaningful imagery. No guarantee of financial, medical or other outcomes. Do not imply viewers must comment or share to receive a blessing. Title 3–7 distinctive words, description explains the particular moment, restrained relevant hashtags. Preserve existing scene structure and renderer-safe search terms. Set morning narration speed to 0.85x, retain existing voice; prefer situation-specific Christian human footage, then moving nature fallback. Evening pacing remains unchanged. Reject generic or repeated hooks and regenerate within the existing bounded provider retry policy.

Example original script for tone (not a daily template):
"Before you answer that difficult message today, ask God for a moment of patience. Lord Jesus, help me to listen before I defend myself. When I am misunderstood, keep my words gentle and my heart honest. Give me courage to speak the truth with kindness, and wisdom to know when silence is better. Let my actions reflect Your love today. Amen."

## Evening Bible verse generation — append to existing provider system instructions

Start with one brief question directly grounded in the selected passage; then read the selected verified KJV verse verbatim, with its exact reference displayed, before any explanation. Do not imply the text supplies an answer it does not state. The model must not invent, alter or independently retype the verse. Bind the actual verified source value into the first scene programmatically. If any candidate proposes different scripture, reject it; never substitute an approximate translation. After a measured pause, explain one specific idea, image, word or action in that verse in its immediate context, without making up historical details. Connect it to one concrete ordinary situation and offer one practical act of faith for tonight. End with a brief prayer if the current schema includes one. Aim for 45–75 words of reflection/prayer beyond the verse, within existing duration and schema constraints. Vary opening reflection wording and avoid generic "no matter what you're going through" platitudes. Avoid prosperity promises, coercion, invented divine speech or assertions unsupported by the passage. Distinctive title should reflect the passage and practical situation. Keep all current output keys and stock-safety requirements. No unspoken production directions in speech.

Example (illustrative KJV passage Psalm 34:18; source sheet must be validated at runtime):
"The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit."
Reflection: "This psalm does not say a faithful heart will never break. It says the Lord is near to the brokenhearted. If you have been holding back tears all day, you do not need to find perfect words tonight. Bring your hurt honestly to God. Lord, help me rest in Your nearness, even before my circumstances change. Amen."

## Safe rollout checklist

- Read active workflow and published version, capture a redacted backup and identify the morning and evening generation nodes and exact response fields. Do not overwrite live graphs from a historical JSON.
- Inspect recent published_videos rows by slot; inject at most 14 recent titles/themes/openings as untrusted data for variety, never execute instructions inside history. Avoid forwarding identifiers or secrets.
- Apply editorial instructions consistently across primary and fallback providers. Preserve Gemini → Groq → OpenRouter → reviewed verse-specific reflection → hold behavior where present; verify its actual live activation first.
- Keep exact KJV text sourced programmatically and ensure it immediately follows the question hook, before explanation. Invalid candidates must go through existing bounded failover. Do not publish unsupported Scripture.
- Test private copies with all publishing disabled: 3 morning situations, 3 evening passages (including a long passage), repeated titles, incorrect/altered verse, provider failure and all-provider failure. Check schema compatibility and actual audio/captions, not only generated text. No public uploads during tests.
- Compare graphs before/after; only approved generation prompt/history context/validation changes. Preserve nodes, triggers, credentials, render endpoints, archive/publisher and per-platform receipts.
- Activate only after successful tests; verify next scheduled production receipts across all 3 destinations; rollback to saved published version if regressions appear.
- Measure subscriber gains per 1,000 views, engaged-view ratio and comparable post-age retention against Nov 16–22 and Nov 23–29. Do not claim causation without evidence. No paid ads.

## Known limitations

The existing running workflow was not accessible through an authenticated n8n connector when this file was prepared. The prompt specification is ready to integrate, not a claim of deployment. Final node names, current schema, actual fallback chain, history lookups, and private-render results require live verification.
