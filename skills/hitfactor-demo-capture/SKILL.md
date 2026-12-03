---
name: hitfactor-demo-capture
description: Record local or multi-cloud browser demos at 1080p, upload MP4s directly to Hitfactor R2, place and polish clips via Hitfactor MCP, and return a ready /edit URL. Use when a developer asks to capture a product demo, record a live app walkthrough, build a split-screen comparison clip, or assemble a rough cut in Hitfactor.
---

# Hitfactor Demo Capture

Record clean browser demos locally and assemble them on a Hitfactor video timeline through the remote Hitfactor MCP server. Keep media bytes off MCP JSON by streaming local MP4 files directly to Cloudflare R2.

## Prerequisites

1. Run `npx @hitfactor/cli init` once to register the Hitfactor MCP server (`https://hitfactorapp.com/api/v1/mcp`), install this skill, and complete OAuth 2.1 sign-in in your browser.
2. Confirm `ffmpeg`, `ffprobe`, and Chromium (`playwright` or `playwright-core`) are available locally (`npx @hitfactor/cli doctor`).
3. No separate `HITFACTOR_API_KEY` is needed when signed in via OAuth 2.1. (Headless scripts can still set `HITFACTOR_API_KEY`.)

## End-to-End Loop

Run these steps in order.

### 1. Boot the target app(s)

Start the local dev server or multi-cloud demo targets. Verify each URL returns HTTP 200 before recording.

```bash
curl -fsS http://localhost:3000 >/dev/null
```

### 2. Write a deterministic demo script

Create a `.json` or `.ts` script for `@hitfactor/cli` (`hitfactor`).

- Use `url` for a single `1920x1080` viewport.
- Use `split` with `"mode": "dual-context"` for side-by-side two-URL demos (for example, AWS on the left and GCP on the right). Dual-context recording uses two isolated Chromium contexts and stitches them with FFmpeg `hstack`, so pages that send `X-Frame-Options: DENY` work cleanly.
- Add `pause` actions (`800` to `1500` ms) after key transitions so viewers can read the result and the editor has clean cut points.
- Use `type` with `delayMs: 45` for readable human-paced input.
- Use `highlight` to call out status badges, metrics, or charts.

Single viewport example (`demo.json`):

```json
{
  "title": "Feature walkthrough",
  "url": "http://localhost:3000",
  "output": { "path": "./tmp-demo.mp4", "width": 1920, "height": 1080, "fps": 30 },
  "actions": [
    { "type": "wait", "selector": "main" },
    { "type": "pause", "ms": 800, "reason": "Establish initial screen" },
    { "type": "click", "selector": "[data-testid='run-btn']" },
    { "type": "waitForText", "text": "Completed" },
    { "type": "highlight", "selector": "[data-testid='result-panel']", "durationMs": 1200, "label": "Result" },
    { "type": "pause", "ms": 1200 }
  ]
}
```

Side-by-side split-screen example (`split-demo.json`):

```json
{
  "title": "AWS + GCP live failover",
  "split": {
    "mode": "dual-context",
    "left": { "url": "http://localhost:4001", "label": "AWS us-east-1" },
    "right": { "url": "http://localhost:4002", "label": "GCP us-central1" },
    "dividerWidthPx": 4,
    "dividerColor": "#111827"
  },
  "output": { "path": "./tmp-split-demo.mp4", "width": 1920, "height": 1080, "fps": 30 },
  "actions": [
    { "type": "wait", "selector": "#app-ready", "pane": "both" },
    { "type": "click", "selector": "#failover-btn", "pane": "left" },
    { "type": "waitForText", "text": "Serving traffic", "pane": "right" },
    { "type": "highlight", "selector": "#traffic-meter", "pane": "right", "durationMs": 1200, "label": "Active" },
    { "type": "pause", "ms": 1200 }
  ]
}
```

Validate the script before recording:

```bash
npx @hitfactor/cli validate --script ./demo.json
```

### 3. Record a 1080p CFR MP4

Run the headless recorder:

```bash
npx @hitfactor/cli record --script ./demo.json --out ./tmp-demo.mp4 --fps 30
```

The CLI always launches Chromium headless and normalizes output with FFmpeg (`libx264`, `yuv420p`, CFR 30 or 60 fps, `-movflags +faststart`, and a silent 48 kHz stereo AAC track when no audio is present).

### 4. Open or create a Hitfactor project and session via MCP

Use the Hitfactor MCP tools:

1. Call `editor_list_projects` to find an existing video project, or call `editor_create_project` with a clear title.
2. Call `editor_open_session` with `projectId` to obtain `sessionId`, `editVersion`, and the canonical `editUrl`.

### 5. Upload the MP4 directly to R2 (no API key needed with OAuth)

Use your existing MCP OAuth session to start and complete the upload, and stream only the raw file bytes locally to R2:

1. Call MCP `editor_upload_start` with `sessionId`, `role` (`clip` for cutaway/B-roll, `screen` for standalone main recording, `image` for PNG/JPEG/WebP), `filename`, `size` (exact byte size on disk), and `contentType`.
2. Save the response JSON to a temporary manifest file (or pipe it via stdin) and stream the parts directly from disk to R2:

```bash
npx @hitfactor/cli upload-parts \
  --file ./tmp-demo.mp4 \
  --manifest ./upload-start.json
```

3. Pass the returned `parts` array (`[{ partNumber, etag }]`) into MCP `editor_upload_complete` with `sessionId`, `assetId`, and `uploadId`. If the local upload fails, call MCP `editor_upload_abort`.
4. Poll MCP `operation_get` (or `editor_asset_status`) until the asset reaches `READY`.

*(Optional one-command shortcut when signed in with `hitfactor login` or `HITFACTOR_API_KEY`: `npx @hitfactor/cli upload --file ./tmp-demo.mp4 --session <sessionId> --role clip` runs start, part upload, complete, and polling automatically.)*

### 6. Inspect the timeline and place the clip via MCP

1. Call `editor_get_timeline` with `sessionId` to read `editVersion`, `durationSeconds`, transcript `lines`, `pauses`, `assets`, and `placements`.
2. Confirm your uploaded `assetId` is `READY`.
3. Call `editor_place_asset` with `sessionId`, `assetId`, `startSeconds`, `expectedEditVersion`, and placement mode:
   - `mode: "overlay"` to show the demo over narration as a cutaway.
   - `mode: "split"` to insert the demo into the main flow.
4. Optionally call `editor_cut` to trim dead air or long pauses using the current `editVersion`.

### 7. Inspect a rendered frame and add zoom or VFX

1. Call `editor_inspect_frame` with `sessionId`, placement `oid`, and `atSeconds` to render a `1600x900` JPEG with a `120 px` coordinate grid.
2. Read the grid coordinates of the UI region you want to emphasize.
3. Call `editor_update_placement` to add `look` zoom keyframes or `retime` time-lapse speedups on the placement.
4. If the section needs a callout graphic or title card, call `editor_validate_vfx` first and then `editor_add_vfx`.

### 8. Return the `/edit` URL to the developer

Give the developer the canonical `/edit` link returned by `editor_open_session` or the upload CLI:

`https://hitfactorapp.com/<orgSlug>/videos/<projectId>/edit`

Any open Hitfactor NLE tab syncs agent edits live every 3 seconds with full Undo support.

## Guardrails

- Never launch a headed browser window on the user's desktop.
- Never pass binary video bytes or base64 video payloads through MCP tool arguments.
- Never print or commit `HITFACTOR_API_KEY`.
- Respect Hitfactor upload limits: 2 GiB max for MP4/WebM/MOV video and 25 MiB max for PNG/JPEG/WebP images.
- Always pass `expectedEditVersion` on timeline writes, and re-read `editor_get_timeline` if a `409` conflict occurs.

## Installing This Skill in Other Coding Agents

- **Claude Code / Antigravity / Codex:** Copy this file to `.agents/skills/hitfactor-demo-capture/SKILL.md` (repo-scoped) or `~/.agents/skills/hitfactor-demo-capture/SKILL.md` (user-scoped).
- **Cursor:** Copy this file to `.cursor/skills/hitfactor-demo-capture/SKILL.md`.
