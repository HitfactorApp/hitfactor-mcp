# Hitfactor YouTube MCP Server

[![HitFactorApp/hitfactor-mcp MCP server](https://glama.ai/mcp/servers/HitFactorApp/hitfactor-mcp/badges/score.svg)](https://glama.ai/mcp/servers/HitFactorApp/hitfactor-mcp)

Built and maintained by **Hitfactor (https://hitfactorapp.com), the YouTube production system for DevRel teams**.

*(Note: Hitfactor at `hitfactorapp.com` is developer video production software and is separate from the `hitfactor.app` shooting sports app. Hitfactor is an independent software product and is not affiliated with or endorsed by YouTube or Google.)*

- **Landing page:** https://hitfactorapp.com/mcp
- **Setup guide:** https://hitfactorapp.com/docs/api/mcp-setup
- **Demo recording & editing guide:** https://hitfactorapp.com/docs/api/demo-editing
- **API overview & reference:** https://hitfactorapp.com/docs/api/
- **OpenAPI 3.1 spec:** https://hitfactorapp.com/docs/api/openapi.json
- **Official MCP Registry ID:** `com.hitfactorapp/youtube-mcp`
- **Open prediction benchmark (`yt-bench`):** https://hitfactorapp.com/benchmark

## Remote Endpoint (Recommended)

- **URL:** `https://hitfactorapp.com/api/v1/mcp`
- **Transport:** Streamable HTTP JSON-RPC 2.0 (`initialize`, `ping`, `tools/list`, `tools/call`)
- **Authentication:** OAuth 2.1 Bearer JWT (recommended for interactive clients) or `x-api-key` header (`hf_live_...` for headless CI)
- **RFC 9728 OAuth metadata:** `https://hitfactorapp.com/.well-known/oauth-protected-resource/api/v1/mcp`

## Fastest Setup

### 1. Coding Agents (OpenCode, Claude Code, Cursor, Codex, Antigravity)

Run one command to configure Hitfactor MCP, install the local demo-capture skill, and open OAuth 2.1 sign-in in your browser (no API key required):

```bash
npx @hitfactor/cli init
```

### 2. One-Click Editor Install (OAuth 2.1)

- [Install in Cursor](https://cursor.com/en-US/install-mcp?name=hitfactor&config=eyJ1cmwiOiJodHRwczovL2hpdGZhY3RvcmFwcC5jb20vYXBpL3YxL21jcCJ9)
- [Install in VS Code](https://vscode.dev/redirect/mcp/install?name=hitfactor&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fhitfactorapp.com%2Fapi%2Fv1%2Fmcp%22%7D)
- [Install in VS Code Insiders](https://insiders.vscode.dev/redirect/mcp/install?name=hitfactor&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fhitfactorapp.com%2Fapi%2Fv1%2Fmcp%22%7D)

Or use the universal installer:

```bash
npx add-mcp https://hitfactorapp.com/api/v1/mcp --name Hitfactor
```

### 3. Client Snippets

**Claude Code (OAuth 2.1 — run `/mcp` to sign in):**

```bash
claude mcp add --transport http hitfactor "https://hitfactorapp.com/api/v1/mcp"
```

**OpenCode (`opencode.json`):**

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "hitfactor": {
      "type": "remote",
      "url": "https://hitfactorapp.com/api/v1/mcp",
      "enabled": true
    }
  }
}
```

**Claude.ai and ChatGPT (OAuth 2.1):**

1. Open **Settings > Connectors** (or **MCP Settings**).
2. Add a custom remote MCP server with URL `https://hitfactorapp.com/api/v1/mcp`.
3. Leave any API key field blank and finish Google sign-in and workspace consent.

### 4. Local Docker / stdio Proxy (Optional)

For stdio-only hosts or containerized runners, this repository includes a zero-dependency Node 22 stdio proxy (`Dockerfile` and `src/index.mjs`) that forwards tool calls to `https://hitfactorapp.com/api/v1/mcp`:

```bash
docker build -t hitfactor-mcp .
docker run -i --rm -e HITFACTOR_API_KEY="hf_live_your_api_key" hitfactor-mcp
```

## Tools (31 Live Today)

Pass a unique `requestId` (up to 255 characters) on billed tool calls to make retries idempotent (replays with the same `requestId` and inputs cost 0 extra credits). Long-running async tools return an `operationId` that you poll with `operation_get`.

### Research, Packaging, Retention & Scripts (12 Tools)

| Tool | Mode | Scope | Credits | What it does |
|---|---|---|---:|---|
| `credits_balance` | Sync | None | 0 | Read organization credit balance and grant expiry dates. |
| `operation_get` | Sync | None | 0 | Read the status and result of an async operation. |
| `research_demand` | Sync | `research:read` | 1 | Query developer topic demand over `d30`, `d90`, and `d365` windows. |
| `research_radar` | Sync | `research:read` | 1 | Discover timely video concepts from breaking tech news across developer feeds. |
| `analyze_channel_retention` | Sync | `retention:read` | 1 | Surface workspace retention patterns, 30-second hook signals, and steepest drop-offs. |
| `rank_packages` | Sync | `packaging:write` | 2 / pair | Run swapped-order pairwise evaluation on 1 to 10 draft title or title-and-thumbnail pairs. |
| `generate_hooks` | Sync | `hooks:write` | 3 | Generate 30-second-capped spoken YouTube hooks. |
| `generate_titles` | Sync | `packaging:write` | 4 | Generate and score candidate YouTube titles conditioned on workspace personas. |
| `critique_retention` | Async | `retention:read` | 8 | Critique a draft hook or script against workspace retention signals and suggest rewrites. |
| `generate_thumbnail` | Async | `packaging:write` | 15 | Generate a draft thumbnail PNG using layout blueprints, brand context, and an optional headshot. |
| `ideate_concepts` | Async | `ideation:write` | 25 | Generate grounded video concepts from workspace docs, breaking tech news, and topic demand. |
| `generate_script` | Async | `scripts:write` | 100 | Generate a full technical YouTube script grounded in your workspace knowledge base and voice. |

### Video Editing & Demo Assembly (19 Tools)

| Tool | Mode | Scope | Credits | What it does |
|---|---|---|---:|---|
| `editor_list_projects` | Sync | `editor:read` | 0 | List channel video projects with canonical `/edit` links and session status. |
| `editor_create_project` | Sync | `editor:write` | 0 | Create a new standalone video project and return its canonical `/edit` link. |
| `editor_open_session` | Sync | `editor:write` | 0 | Open or reuse an editor session (`auto` or `freestyle`) for a project. |
| `editor_upload_start` | Sync | `editor:write` | 0 | Issue presigned Cloudflare R2 multipart PUT URLs for direct-to-R2 media upload. |
| `editor_upload_complete` | Async | `editor:write` | 0 (image) / 2/min (video) | Finalize a direct-to-R2 multipart upload and run media ingest/transcription. |
| `editor_upload_abort` | Sync | `editor:write` | 0 | Abort an incomplete multipart upload and clean up the pending asset. |
| `editor_asset_status` | Sync | `editor:read` | 0 | Check upload, ingest, and proxy readiness for an editor asset. |
| `editor_get_timeline` | Sync | `editor:read` | 0 | Read `editVersion`, transcript lines, pauses, uploaded assets, and current placements. |
| `editor_place_asset` | Sync | `editor:write` | 0 | Place an uploaded video clip or image onto the timeline (`overlay` or `split`). |
| `editor_update_placement` | Sync | `editor:write` | 0 | Move, trim, retime, or add transitions and zoom keyframes to a placement. |
| `editor_remove_placement` | Sync | `editor:write` | 0 | Remove a placement from the timeline. |
| `editor_cut` | Sync | `editor:write` | 0 | Remove silence or unwanted time ranges from the main track. |
| `editor_inspect_frame` | Sync | `editor:read` | 0 | Render a 1600x900 JPEG proof frame with a 120 px coordinate grid for zoom/layout checks. |
| `editor_validate_vfx` | Sync | `editor:write` | 1 | Validate a custom HyperFrames HTML callout or title card on the GPU browser validator. |
| `editor_add_vfx` | Sync | `editor:write` | 5 | Save a validated HyperFrames VFX asset or catalog entry and place it atomically. |
| `editor_undo_vfx` | Sync | `editor:write` | 0 | Revert a VFX edit on the timeline. |
| `editor_list_review_notes` | Sync | `editor:read` | 0 | Read timestamped reviewer comments left in Hitfactor Studio. |
| `editor_reply_review_note` | Sync | `editor:write` | 0 | Reply to or resolve a Studio review note thread. |
| `editor_export` | Async | `editor:write` | 10 | Render a final 1080p MP4 export and return a signed 24-hour download URL. |

## License

MIT — see [LICENSE](./LICENSE).
