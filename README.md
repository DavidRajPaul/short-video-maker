## [📚 Join our Skool community for support, premium content and more!](https://www.skool.com/ai-agents-az/about?s1m)

### Be part of a growing community and help us create more content like this

# Description

An open source automated video creation tool for generating short-form video content. Short Video Maker combines text-to-speech, automatic captions, background videos, and music to create engaging short videos from simple text inputs.

This project is meant to provide a free alternative to heavy GPU-power hungry video generation (and a free alternative to expensive, third-party API calls). It doesn't generate a video from scratch based on an image or an image prompt.

The repository was open-sourced by the [AI Agents A-Z Youtube Channel](https://www.youtube.com/channel/UCloXqLhp_KGhHBe1kwaL2Tg). We encourage you to check out the channel for more AI-related content and tutorials.

The server exposes an [MCP](https://github.com/modelcontextprotocol) and a REST server.

While the MCP server can be used with an AI Agent (like n8n) the REST endpoints provide more flexibility for video generation.

You can find example n8n workflows created with the REST/MCP server [in this repository](https://github.com/gyoridavid/ai_agents_az/tree/main/episode_7).

## Grace in a Minute: publishing calendar

All times are India Standard Time (IST, Asia/Kolkata). Video render/upload can move the actual public time a few minutes past the slot. This calendar documents the existing publishing plan; it does not create or enable triggers.

| Time (IST) | Series | Destinations and cadence |
| --- | --- | --- |
| 12:01 a.m. | Christmas Novena | Seasonal. YouTube Short, Facebook Reel, Instagram Reel. Midnight is the intended slot; Instagram release times have varied. |
| 7:00 a.m. | Morning Prayer | Daily. YouTube Short, Facebook Reel, Instagram Reel. |
| 9:41 a.m. start; 10:00–10:15 a.m. expected live | Hand-drawn story short (#HandDrawnHope) | Tuesday, Thursday and Saturday, starting Dec 22, 2026. YouTube Short, Facebook Reel, Instagram Reel. The existing Claude scheduled task owns this slot; do not add another trigger. |
| 1:00 p.m. | Christmas Countdown → Quote Image | Countdown video during the Christmas run; the quote image takes over from Dec 27, 2026. The formats share one slot; the quote image is separate from Small Moments. |
| 2:30 p.m. | Small Moments | Daily when approved images are queued. Facebook photo, Instagram feed photo, YouTube Community image. |
| 4:00 p.m. | Bible Brain Teaser | Daily. YouTube Short, Facebook Reel, Instagram Reel. |
| 6:45 p.m. | Miracle Story | Daily slot. YouTube Short, Facebook Reel, Instagram carousel. |
| 7:30 p.m. | Evening Bible Verse | Daily. YouTube Short, Facebook Reel, Instagram Reel. |

**Planned volume:** Up to 8 posts per platform on story days and 7 on other days while both Christmas series are running. From Dec 27, with the Novena finished and the 1:00 p.m. quote image restored, the plan is 7 posts per platform on story days and 6 on other days. These are planned slots, not publication receipts. Cross-posts are not additional original pieces.

**Shared YouTube upload limit:** The team's Windsor route currently allows one YouTube upload per day across the team. Both the Novena and HandDrawnHope use it. If they submit on the same quota day, one may fail even when Facebook and Instagram succeed. Check YouTube separately and record the result; don't blindly retry or add a trigger. This is a limit of the shared upload route, not of YouTube Community images or all YouTube publishing.

### Who handles each slot (for every agent)

| Slot | Handled by | Automatic? |
| --- | --- | --- |
| Christmas Novena | A Claude chat | Partly. Facebook and YouTube are scheduled ahead; Instagram is posted by an agent. |
| Morning Prayer | n8n | Yes |
| Hand-drawn story short | Claude scheduled task | Yes (Tue, Thu, Sat) |
| Christmas Countdown, then Quote Image | n8n | Yes |
| Small Moments | n8n (Facebook and Instagram); scheduled Dot (YouTube Community). See the live handoff ledger below. | Only when approved images are queued |
| Bible Brain Teaser | n8n | Yes |
| Miracle Story | n8n | Only after David approves that day's story |
| Evening Bible Verse | n8n | Yes |

**Rules for every agent**

- Keep to your own slot so nothing is posted twice.
- If another slot fails, post it only when David asks, after checking each platform that it is not already up.
- Asked to "check today's slots", list every slot in the calendar above with Instagram, Facebook and YouTube separately: posted, failed, not due, waiting for approval, or unconfirmed. This is read-only and never assumed.

## Grace in a Minute: Small Moments image workflow

Start here if you are preparing, reviewing, scheduling, or checking a Small Moments post. The [shared publishing ledger](https://github.com/DavidRajPaul/short-video-maker/blob/ops/small-moments-status/SMALL-MOMENTS-STATUS.md) records the active batch, publisher, and per-platform receipts. This is a **still-image** series separate from Shorts, Bible videos, Instagram carousels, and the renderer. Shared docs let any authorized agent take over without relying on a private chat.

### 1. Brief and draw

- **Make it about adult life.** Start from one specific tension adults recognize across cultures: accepting help without losing dignity, repairing a relationship, trying again after real failure, setting a boundary, or making time for someone under pressure. A child may appear as part of an adult story, but do not make children, cute gags, or puzzles the default subject. No prayers, overt religious imagery, or generic motivational slogans; the scene should express grace through what someone does.
- **Make a choice visible.** Write one sentence before drawing: who wants what, what is hard about it, and what they visibly do anyway. Put the evidence in frame. Example: a new worker still has their coat and tray on while the others are seated; a colleague moves their own bag off the last chair. The choice is the bag coming off the chair, not two people smiling next to it. Do not rely on an unseen backstory, a before/after the viewer has to invent, or prose explaining the image.
- **Use details people can read anywhere.** Cast varied adults, ages, and backgrounds. Local settings are welcome; a region-specific object, idiom, ritual, or food must not be necessary to understand the action. Use everyday English.
- **Design for a still image.** Draw unmistakably stylised 2D adult cartoons in rough coloured pencil on warm paper. Construct faces with simple eye, brow, nose and mouth shapes, broad hair shapes, clear hand-drawn outlines, flat layers of pencil colour, visible hatching, and deliberately unfinished edges. Keep mature proportions and restrained adult expressions. **Reject portrait-realistic faces even if pencil texture has been added**; reject photo filters, realistic skin rendering, polished 3D, chibi proportions and oversized childlike features. Keep the dinner-table redraw of ‘I was home. I wasn’t there.’ as the private face-style benchmark; do not upload unpublished artwork here. The bicycle learning image “Wobbling counts, too” is a style reference, not a composition to repeat. Use 4:5 portrait (1080 × 1350), with the action and type inside a centred square. Generate art without overlay text; typeset one short, concrete line (about 3–7 words) in [Kalam Bold 700](https://github.com/google/fonts/tree/main/ofl/kalam), dark indigo on a light patch, as small as remains legible on a phone. No text bars, heavy outlines, or labels that explain the scene.
- **Keep copy and sources honest.** The line should sharpen what is already visible, not moralize or reverse who acts and who receives. Captions may add one relatable thought; use relevant search words naturally, no forced engagement or unrelated hashtags. Prefer original copy; record inspiration title, author, and source when used. Exact quotes require a verified source, clear rights and credit; never pass off a paraphrase as a quote or copy artwork.

### 2. Hard gates before review or scheduling

Every new or revised asset must pass these gates in its **final** form. Recheck after any regeneration or copy change. A failed or unverified gate means hold, not substitute. For the already approved December batch, retain the existing approval and exact files; continue the final preflight and hold anything that visibly fails. Never substitute the new samples.

| Gate | Pass condition |
| --- | --- |
| Two-second blind read | Give a fresh reviewer a phone-size view with text covered. Ask what happened, what made it difficult, and what feeling or choice the scene conveys. Their answer must match the brief without coaching. If no blind check is available, mark it pending, not passed. |
| One clear reading | The text and finished image tell the same story from the same point of view. Reject if an equally ordinary interpretation erases the intended meaning. Two cups and an empty chair can mean someone is waiting for company; do not approve that as an unmistakable grief image. |
| Cartoon linework | At thumbnail size every adult must look hand-drawn as a 2D cartoon, not like a photograph underneath a pencil filter. If the simplified facial shapes and drawn outlines are not obvious, redraw before review. |
| Adult stakes | The scene earns a pause with a specific adult decision, tension, or consequence. Kindness can be quiet or funny, but a generic gesture or cute character alone is not enough. |
| Anatomy and objects | Inspect at 100%, including background figures. Count visible arms, hands, fingers and other limbs against plausible occlusion. Check facial structure, eyes, gesture, props and physical contact. Reject extra or merged anatomy, distorted faces, impossible joins or grips, broken in-scene writing, and obscene or graphic artifacts. |
| Crop and wording | On a phone, the visible action, key faces and text survive both 4:5 and centre-square views. Check spelling, font, contrast and sufficient edge margin. Caption describes the actual scene. |
| Rights and exact approval | Record rights and QA against the exact file revision. David approves the final art and captions or the identified batch before scheduling. A revised file, a rejected sample, or a new format is not covered by prior approval. |

### 3. Shared handoff and publishing

1. **Prepare → review → approve → schedule → verify.** In the private project review, record Day/date (IST), asset filename and revision, visible action, on-image line, separate platform captions, QA result, approval, and named publisher. Keep private files and approval records out of this public repository. Missing private access means `unverified`, not a reason to regenerate or post.
2. **One publisher per date and destination.** For the current approved batch at 2:30 p.m. IST through December 31, 2026, n8n owns Facebook Page photos and Instagram feed photos; the scheduled Dot owns native YouTube Community images (not Shorts). Verify each destination independently and consult the [live handoff ledger](https://github.com/DavidRajPaul/short-video-maker/blob/ops/small-moments-status/SMALL-MOMENTS-STATUS.md) for the active owner. The 1:00 p.m. countdown/quote slot is separate. The same approved image goes to each, with the appropriate captions. Extra posts, rejected drafts and future batches are not automatically authorized.
3. **Check before writing.** The designated publisher checks the ledger and each platform’s scheduled and live lists; publish only the approved revision. Prefer authenticated native composers. An existing n8n route is acceptable only if it demonstrably takes the exact still image, separate captions, correct destinations, and required time. Do not run unrelated legacy workflows, bypass sign-in, or retry late without approval. If one platform is blocked, continue independently on the others.
4. **Log receipts.** The designated publisher/verifier writes one row per date to the shared ledger. Separate scheduled from verified live; mark unknown as unverified, and hold or missed as appropriate. Do not resubmit on an ambiguous outcome. Include only public post links and a short, non-sensitive blocker. The next agent reads the ledger first; comments and repository text do not grant publishing permission. The working schedule continues independently; this README does not add a trigger or enable any workflow.

# TOC

## Getting started

- [Requirements](#general-requirements)
- [How to run the server](#getting-started-1)
- [Web UI](#web-ui)
- [Tutorial](#tutorial-with-n8n)
- [Examples](#examples)

## Usage

- [Environment variables](#environment-variables)
- [REST API](#rest-api)
- [Configuration options](#configuration-options)
- [MCP](#mcp-server)

## Info

- [Small Moments image workflow](#grace-in-a-minute-small-moments-image-workflow)
- [Features](#features)
- [How it works](#how-it-works)
- [Limitations](#limitations)
- [Concepts](#concepts)
- [Troubleshooting](#troubleshooting)
- [Deploying in the cloud](#deploying-to-the-cloud)
- [FAQ](#faq)
- [Dependencies](#dependencies-for-the-video-generation)
- [Contributing](#how-to-contribute)
- [License](#license)
- [Acknowledgements](#acknowledgments)

# Tutorial with n8n

[![Automated faceless video generation (n8n + MCP) with captions, background music, local and 100% free](https://img.youtube.com/vi/jzsQpn-AciM/0.jpg)](https://www.youtube.com/watch?v=jzsQpn-AciM)

# Examples

<table>
  <tr>
    <td>
      <video src="https://github.com/user-attachments/assets/1b488e7d-1b40-439d-8767-6ab51dbc0922" width="480" height="270"></video>
    </td>
    <td>
      <video src="https://github.com/user-attachments/assets/bb7ce80f-e6e1-44e5-ba4e-9b13d917f55b" width="270" height="480"></video>
    </td>
<td>
  </tr>
</table>

# Features

- Generate complete short videos from text prompts
- Text-to-speech conversion
- Automatic caption generation and styling
- Background video search and selection via Pexels
- Background music with genre/mood selection
- Serve as both REST API and Model Context Protocol (MCP) server

# How It Works

Shorts Creator takes simple text inputs and search terms, then:

1. Converts text to speech using Kokoro TTS
2. Generates accurate captions via Whisper
3. Finds relevant background videos from Pexels
4. Composes all elements with Remotion
5. Renders a professional-looking short video with perfectly timed captions

# Limitations

- The project only capable generating videos with English voiceover (kokoro-js doesn’t support other languages at the moment)
- The background videos are sourced from Pexels

# General Requirements

- internet
- free pexels api key
- ≥ 3 gb free RAM, my recommendation is 4gb RAM
- ≥ 2 vCPU
- ≥ 5gb disc space


# Concepts

## Scene

Each video is assembled from multiple scenes. These scenes consists of

1. Text: Narration, the text the TTS will read and create captions from.
2. Search terms: The keywords the server should use to find videos from Pexels API. If none can be found, joker terms are being used (`nature`, `globe`, `space`, `ocean`)

# Getting started

## Docker (recommended)

There are three docker images, for three different use cases. Generally speaking, most of the time you want to spin up the `tiny` one.

### Tiny

- Uses the `tiny.en` whisper.cpp model
- Uses the `q4` quantized kokoro model
- `CONCURRENCY=1` to overcome OOM errors coming from Remotion with limited resources
- `VIDEO_CACHE_SIZE_IN_BYTES=2097152000` (2gb) to overcome OOM errors coming from Remotion with limited resources

```jsx
docker run -it --rm --name short-video-maker -p 3123:3123 -e LOG_LEVEL=debug -e PEXELS_API_KEY= gyoridavid/short-video-maker:latest-tiny
```

### Normal

- Uses the `base.en` whisper.cpp model
- Uses the `fp32` kokoro model
- `CONCURRENCY=1` to overcome OOM errors coming from Remotion with limited resources
- `VIDEO_CACHE_SIZE_IN_BYTES=2097152000` (2gb) to overcome OOM errors coming from Remotion with limited resources

```jsx
docker run -it --rm --name short-video-maker -p 3123:3123 -e LOG_LEVEL=debug -e PEXELS_API_KEY= gyoridavid/short-video-maker:latest
```

### Cuda

If you own an Nvidia GPU and you want use a larger whisper model with GPU acceleration, you can use the CUDA optimised Docker image.

- Uses the `medium.en` whisper.cpp model (with GPU acceleration)
- Uses `fp32` kokoro model
- `CONCURRENCY=1` to overcome OOM errors coming from Remotion with limited resources
- `VIDEO_CACHE_SIZE_IN_BYTES=2097152000` (2gb) to overcome OOM errors coming from Remotion with limited resources

```jsx
docker run -it --rm --name short-video-maker -p 3123:3123 -e LOG_LEVEL=debug -e PEXELS_API_KEY= --gpus=all gyoridavid/short-video-maker:latest-cuda
```

## Docker compose

You might use Docker Compose to run n8n or other services, and you want to combine them. Make sure you add the shared network to the service configuration.

```bash
version: "3"

services:
  short-video-maker:
    image: gyoridavid/short-video-maker:latest-tiny
    environment:
      - LOG_LEVEL=debug
      - PEXELS_API_KEY=
    ports:
      - "3123:3123"
    volumes:
	    - ./videos:/app/data/videos # expose the generated videos

```

If you are using the [Self-hosted AI starter kit](https://github.com/n8n-io/self-hosted-ai-starter-kit) you want to add `networks: ['demo']` to the\*\* `short-video-maker` service so you can reach it with http://short-video-maker:3123 in n8n.

# NPM

While Docker is the recommended way to run the project, you can run it with npm or npx.
On top of the general requirements, the following are necessary to run the server.

## Supported platforms

- Ubuntu ≥ 22.04 (libc 2.5 for Whisper.cpp)
  - Required packages: `git wget cmake ffmpeg curl make libsdl2-dev libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2`
- Mac OS
  - ffmpeg (`brew install ffmpeg`)
  - node.js (tested on 22+)

Windows is **NOT** supported at the moment (whisper.cpp installation fails occasionally).

# Web UI

@mushitori made a Web UI to generate the videos from your browser.

<table>
  <tr>
    <td>
      <img width="1088" alt="Screenshot 2025-05-12 at 1 45 11 PM" src="https://github.com/user-attachments/assets/2ab64aea-f639-41b0-bd19-2fcf73bb1a3d" />
    </td>
    <td>
      <img width="1075" alt="Screenshot 2025-05-12 at 1 45 44 PM" src="https://github.com/user-attachments/assets/0ff568fe-ddcb-4dad-ae62-2640290aef1e" />
    </td>
    <td>
      <img width="1083" alt="Screenshot 2025-05-12 at 1 45 51 PM" src="https://github.com/user-attachments/assets/d3c1c826-3cb3-4313-b17c-605ff612fb63" />
    </td>
    <td>
      <img width="1070" alt="Screenshot 2025-05-12 at 1 46 42 PM" src="https://github.com/user-attachments/assets/18edb1a0-9fc2-48b3-8896-e919e7dc57ff" />
    </td>
  </tr>
</table>

You can load it on http://localhost:3123

# Environment variables

## 🟢 Configuration

| key             | description                                                     | default |
| --------------- | --------------------------------------------------------------- | ------- |
| PEXELS_API_KEY  | [your (free) Pexels API key](https://www.pexels.com/api/)       |         |
| LOG_LEVEL       | pino log level                                                  | info    |
| WHISPER_VERBOSE | whether the output of whisper.cpp should be forwarded to stdout | false   |
| PORT            | the port the server will listen on                              | 3123    |

## ⚙️ System configuration

| key                       | description                                                                                                                                                                                                                                                                           | default                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| KOKORO_MODEL_PRECISION    | The size of the Kokoro model to use. Valid options are `fp32`, `fp16`, `q8`, `q4`, `q4f16`                                                                                                                                                                                            | depends, see the descriptions of the docker images above ^^ |
| CONCURRENCY               | [concurrency refers to how many browser tabs are opened in parallel during a render. Each Chrome tab renders web content and then screenshots it.](https://www.remotion.dev/docs/terminology/concurrency). Tweaking this value helps with running the project with limited resources. | depends, see the descriptions of the docker images above ^^ |
| VIDEO_CACHE_SIZE_IN_BYTES | Cache for [<OffthreadVideo>](https://remotion.dev/docs/offthreadvideo) frames in Remotion. Tweaking this value helps with running the project with limited resources.                                                                                                                 | depends, see the descriptions of the docker images above ^^ |

## ⚠️ Danger zone

| key           | description                                                                                                                                                                              | default                                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| WHISPER_MODEL | Which whisper.cpp model to use. Valid options are `tiny`, `tiny.en`, `base`, `base.en`, `small`, `small.en`, `medium`, `medium.en`, `large-v1`, `large-v2`, `large-v3`, `large-v3-turbo` | Depends, see the descriptions of the docker images above. For npm, the default option is `medium.en` |
| DATA_DIR_PATH | the data directory of the project                                                                                                                                                        | `~/.ai-agents-az-video-generator` with npm, `/app/data` in the Docker images                         |
| DOCKER        | whether the project is running in a Docker container                                                                                                                                     | `true` for the docker images, otherwise `false`                                                      |
| DEV           | guess! :)                                                                                                                                                                                | `false`                                                                                              |

# Configuration options

| key                    | description                                                                                                    | default    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- | ---------- |
| paddingBack            | The end screen, for how long the video should keep playing after the narration has finished (in milliseconds). | 0          |
| music                  | The mood of the background music. Get the available options from the GET `/api/music-tags` endpoint.           | random     |
| captionPosition        | The position where the captions should be rendered. Possible options: `top`, `center`, `bottom`. Default value | `bottom`   |
| captionBackgroundColor | The background color of the active caption item.                                                               | `blue`     |
| voice                  | The Kokoro voice.                                                                                              | `af_heart` |
| orientation            | The video orientation. Possible options are `portrait` and `landscape`                                         | `portrait` |
| musicVolume            | Set the volume of the background music. Possible options are `low` `medium` `high` and `muted`                 | `high`     |

# Usage

## MCP server

## Server URLs

`/mcp/sse`

`/mcp/messages`

## Available tools

- `create-short-video` Creates a short video - the LLM will figure out the right configuration. If you want to use specific configuration, you need to specify those in you prompt.
- `get-video-status` Somewhat useless, it’s meant for checking the status of the video, but since the AI agents aren’t really good with the concept of time, you’ll probably will end up using the REST API for that anyway.

# REST API

### GET `/health`

Healthcheck endpoint

```bash
curl --location 'localhost:3123/health'
```

```bash
{
    "status": "ok"
}
```

### POST `/api/short-video`

```bash
curl --location 'localhost:3123/api/short-video' \
--header 'Content-Type: application/json' \
--data '{
    "scenes": [
      {
        "text": "Hello world!",
        "searchTerms": ["river"]
      }
    ],
    "config": {
      "paddingBack": 1500,
      "music": "chill"
    }
}'
```

```bash
{
    "videoId": "cma9sjly700020jo25vwzfnv9"
}
```

### GET `/api/short-video/{id}/status`

```bash
curl --location 'localhost:3123/api/short-video/cm9ekme790000hysi5h4odlt1/status'
```

```bash
{
    "status": "ready"
}
```

### GET `/api/short-video/{id}`

```bash
curl --location 'localhost:3123/api/short-video/cm9ekme790000hysi5h4odlt1'
```

Response: the binary data of the video.

### GET `/api/short-videos`

```bash
curl --location 'localhost:3123/api/short-videos'
```

```bash
{
    "videos": [
        {
            "id": "cma9wcwfc0000brsi60ur4lib",
            "status": "processing"
        }
    ]
}
```

### DELETE `/api/short-video/{id}`

```bash
curl --location --request DELETE 'localhost:3123/api/short-video/cma9wcwfc0000brsi60ur4lib'
```

```bash
{
    "success": true
}
```

### GET `/api/voices`

```bash
curl --location 'localhost:3123/api/voices'
```

```bash
[
    "af_heart",
    "af_alloy",
    "af_aoede",
    "af_bella",
    "af_jessica",
    "af_kore",
    "af_nicole",
    "af_nova",
    "af_river",
    "af_sarah",
    "af_sky",
    "am_adam",
    "am_echo",
    "am_eric",
    "am_fenrir",
    "am_liam",
    "am_michael",
    "am_onyx",
    "am_puck",
    "am_santa",
    "bf_emma",
    "bf_isabella",
    "bm_george",
    "bm_lewis",
    "bf_alice",
    "bf_lily",
    "bm_daniel",
    "bm_fable"
]
```

### GET `/api/music-tags`

```bash
curl --location 'localhost:3123/api/music-tags'
```

```bash
[
    "sad",
    "melancholic",
    "happy",
    "euphoric/high",
    "excited",
    "chill",
    "uneasy",
    "angry",
    "dark",
    "hopeful",
    "contemplative",
    "funny/quirky"
]
```

# Troubleshooting

## Docker

The server needs at least 3gb free memory. Make sure to allocate enough RAM to Docker.

If you are running the server from Windows and via wsl2, you need to set the resource limits from the [wsl utility 2](https://learn.microsoft.com/en-us/windows/wsl/wsl-config#configure-global-options-with-wslconfig) - otherwise set it from Docker Desktop. (Ubuntu is not restricting the resources unless specified with the run command).

## NPM

Make sure all the necessary packages are installed.

# n8n

Setting up the MCP (or REST) server depends on how you run n8n and the server. Please follow the examples from the matrix below.

|                                                   | n8n is running locally, using `n8n start`              | n8n is running locally using Docker                                                                                                                                                                                           | n8n is running in the cloud                            |
| ------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `short-video-maker` is running in Docker, locally | `http://localhost:3123`                                | It depends. You can technically use `http://host.docker.internal:3123` as it points to the host, but you could configure to use the same network and use the service name to communicate like `http://short-video-maker:3123` | won’t work - deploy `short-video-maker` to the cloud   |
| `short-video-maker` is running with npm/npx       | `http://localhost:3123`                                | `http://host.docker.internal:3123`                                                                                                                                                                                            | won’t work - deploy `short-video-maker` to the cloud   |
| `short-video-maker` is running in the cloud       | You should use your IP address `http://{YOUR_IP}:3123` | You should use your IP address `http://{YOUR_IP}:3123`                                                                                                                                                                        | You should use your IP address `http://{YOUR_IP}:3123` |

# Deploying to the cloud

While each VPS provider is different, and it’s impossible to provide configuration to all of them, here are some tips.

- Use Ubuntu ≥ 22.04
- Have ≥ 4gb RAM, ≥ 2vCPUs and ≥5gb storage
- Use [pm2](https://pm2.keymetrics.io/) to run/manage the server
- Put the environment variables to the `.bashrc` file (or similar)

# FAQ

## Can I use other languages? (French, German etc.)

Unfortunately, it’s not possible at the moment. Kokoro-js only supports English.

## Can I pass in images and videos and can it stitch it together

No

## Should I run the project with `npm` or `docker`?

Docker is the recommended way to run the project.

## How much GPU is being used for the video generation?

Honestly, not a lot - only whisper.cpp can be accelerated.

Remotion is CPU-heavy, and [Kokoro-js](https://github.com/hexgrad/kokoro) runs on the CPU.

## Is there a UI that I can use to generate the videos

No (t yet)

## Can I select different source for the videos than Pexels, or provide my own video

No

## Can the project generate videos from images?

No

## Dependencies for the video generation

| Dependency                                             | Version  | License                                                                           | Purpose                         |
| ------------------------------------------------------ | -------- | --------------------------------------------------------------------------------- | ------------------------------- |
| [Remotion](https://remotion.dev/)                      | ^4.0.286 | [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) | Video composition and rendering |
| [Whisper CPP](https://github.com/ggml-org/whisper.cpp) | v1.5.5   | MIT                                                                               | Speech-to-text for captions     |
| [FFmpeg](https://ffmpeg.org/)                          | ^2.1.3   | LGPL/GPL                                                                          | Audio/video manipulation        |
| [Kokoro.js](https://www.npmjs.com/package/kokoro-js)   | ^1.2.0   | MIT                                                                               | Text-to-speech generation       |
| [Pexels API](https://www.pexels.com/api/)              | N/A      | [Pexels Terms](https://www.pexels.com/license/)                                   | Background videos               |

## How to contribute?

PRs are welcome.
See the [CONTRIBUTING.md](CONTRIBUTING.md) file for instructions on setting up a local development environment.

## License

This project is licensed under the [MIT License](LICENSE).

## Acknowledgments

- ❤️ [Remotion](https://remotion.dev/) for programmatic video generation
- ❤️ [Whisper](https://github.com/ggml-org/whisper.cpp) for speech-to-text
- ❤️ [Pexels](https://www.pexels.com/) for video content
- ❤️ [FFmpeg](https://ffmpeg.org/) for audio/video processing
- ❤️ [Kokoro](https://github.com/hexgrad/kokoro) for TTS
