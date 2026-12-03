# Hitfactor YouTube MCP Server

[![CI](https://github.com/HitfactorApp/hitfactor-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/HitfactorApp/hitfactor-mcp/actions/workflows/ci.yml)
[![HitfactorApp/hitfactor-mcp MCP server](https://glama.ai/mcp/servers/HitfactorApp/hitfactor-mcp/badges/score.svg)](https://glama.ai/mcp/servers/HitfactorApp/hitfactor-mcp)
[![Hitfactor MCP connector](https://glama.ai/mcp/connectors/com.hitfactorapp/youtube-mcp/badges/score.svg)](https://glama.ai/mcp/connectors/com.hitfactorapp/youtube-mcp)

Official open-source TypeScript MCP server (built with `@modelcontextprotocol/sdk`) for the **Hitfactor Public REST API** (`https://hitfactorapp.com/api/v1`), the YouTube production system for DevRel and developer-tool teams.

*(Note: Hitfactor at `hitfactorapp.com` is developer video production software and is separate from the `hitfactor.app` shooting sports app. Hitfactor is an independent software product and is not affiliated with or endorsed by YouTube or Google.)*

- **Landing page:** https://hitfactorapp.com/mcp
- **Setup guide:** https://hitfactorapp.com/docs/api/mcp-setup
- **Demo recording & editing guide:** https://hitfactorapp.com/docs/api/demo-editing
- **REST API overview & reference:** https://hitfactorapp.com/docs/api/
- **OpenAPI 3.1 spec:** https://hitfactorapp.com/docs/api/openapi.json
- **Privacy policy:** https://hitfactorapp.com/policies/privacy
- **Security policy:** [SECURITY.md](./SECURITY.md)
- **Official MCP Registry ID:** `com.hitfactorapp/youtube-mcp`

## Architecture

This repository implements the MCP server directly over the **Hitfactor Public REST API (`/api/v1/*`)** using `@modelcontextprotocol/sdk`:

- `src/server.ts` — Constructs the `@modelcontextprotocol/sdk` `Server` and handles `tools/list`, `tools/call`, `resources/list`, and `prompts/list`.
- `src/tools/catalog.ts` — Declares all 31 Hitfactor tools with JSON Schema input validation, REST method/path bindings, scopes, and MCP safety annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).
- `src/tools/executor.ts` — Extracts optional `requestId` into `Idempotency-Key`, dispatches REST calls, and returns structured MCP tool responses and typed errors.
- `src/client.ts` — Typed HTTP client for `https://hitfactorapp.com/api/v1` with path parameter resolution, query serialization, timeout control, and `x-api-key` authentication.
- `src/index.ts` — Stdio transport entrypoint (`StdioServerTransport`) for local clients and Docker containers.

## Running Locally (Stdio / Docker)

### Prerequisites

- Node.js 20+ (or Docker)
- A scoped Hitfactor API key (`hf_live_...`) created in Hitfactor under `/<workspace>/api`

### Build and Run with Node

```bash
npm install
npm run build
HITFACTOR_API_KEY="hf_live_your_api_key" node dist/index.js
```

### Run with Docker

```bash
docker build -t hitfactor-mcp .
docker run -i --rm -e HITFACTOR_API_KEY="hf_live_your_api_key" hitfactor-mcp
```

### Configure in Claude Desktop / Cursor / VS Code (Stdio)

```json
{
  "mcpServers": {
    "hitfactor": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "HITFACTOR_API_KEY", "hitfactor-mcp"],
      "env": {
        "HITFACTOR_API_KEY": "hf_live_your_api_key"
      }
    }
  }
}
```

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `HITFACTOR_API_KEY` | Yes (for tool execution) | — | Scoped `hf_live_...` API key from `/<workspace>/api` |
| `HITFACTOR_API_BASE_URL` | No | `https://hitfactorapp.com/api/v1` | Override the Hitfactor REST API base URL |

## Hosted OAuth 2.1 Option & Agent Plugins

If you prefer zero local setup and browser-based OAuth 2.1 sign-in (no API key required), Hitfactor also hosts a Streamable HTTP connector at `https://hitfactorapp.com/api/v1/mcp`:

```bash
npx @hitfactor/cli init
```

- [Install in Cursor](https://cursor.com/en-US/install-mcp?name=hitfactor&config=eyJ1cmwiOiJodHRwczovL2hpdGZhY3RvcmFwcC5jb20vYXBpL3YxL21jcCJ9)
- [Install in VS Code](https://vscode.dev/redirect/mcp/install?name=hitfactor&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fhitfactorapp.com%2Fapi%2Fv1%2Fmcp%22%7D)
- **Gemini CLI extension:** `gemini extensions install https://github.com/HitfactorApp/hitfactor-mcp` (uses `gemini-extension.json` + bundled `hitfactor-demo-capture` skill)
- **Claude Code plugin:** Packaged with `.claude-plugin/plugin.json`, `.mcp.json`, and `skills/hitfactor-demo-capture/SKILL.md`

## Tools (31 Live)

Pass a unique `requestId` (up to 255 characters) on billed tool calls to send an `Idempotency-Key` header (replays with the same `requestId` and inputs cost 0 extra credits). Long-running async tools return an `operationId` that you poll with `operation_get`.

### Research, Packaging, Retention & Scripts (12 Tools)

| Tool | REST Endpoint | Scope | Credits | What it does |
|---|---|---|---:|---|
| `credits_balance` | `GET /credits/balance` | None | 0 | Read organization credit balance and grant expiry dates. |
| `operation_get` | `GET /operations/{operationId}` | None | 0 | Read the status and result of an async operation. |
| `research_demand` | `POST /research/demand` | `research:read` | 1 | Query developer topic demand over `d30`, `d90`, and `d365` windows. |
| `research_radar` | `POST /research/radar` | `research:read` | 1 | Discover timely video concepts from breaking tech news across developer feeds. |
| `analyze_channel_retention` | `POST /retention/channel` | `retention:read` | 1 | Surface workspace retention patterns, 30-second hook signals, and steepest drop-offs. |
| `rank_packages` | `POST /packages/rank` | `packaging:write` | 2 / pair | Run swapped-order pairwise evaluation on 1 to 10 draft title or title-and-thumbnail pairs. |
| `generate_hooks` | `POST /hooks/generate` | `hooks:write` | 3 | Generate 30-second-capped spoken YouTube hooks. |
| `generate_titles` | `POST /titles/generate` | `packaging:write` | 4 | Generate and score candidate YouTube titles conditioned on workspace personas. |
| `critique_retention` | `POST /retention/critique` | `retention:read` | 8 | Critique a draft hook or script against workspace retention signals and suggest rewrites. |
| `generate_thumbnail` | `POST /thumbnails/generate` | `packaging:write` | 15 | Generate a draft thumbnail PNG using layout blueprints, brand context, and an optional headshot. |
| `ideate_concepts` | `POST /concepts/ideate` | `ideation:write` | 25 | Generate grounded video concepts from workspace docs, breaking tech news, and topic demand. |
| `generate_script` | `POST /scripts/generate` | `scripts:write` | 100 | Generate a full technical YouTube script grounded in your workspace knowledge base and voice. |

### Video Editing & Demo Assembly (19 Tools)

| Tool | REST Endpoint | Scope | Credits | What it does |
|---|---|---|---:|---|
| `editor_list_projects` | `GET /editor/projects` | `editor:read` | 0 | List channel video projects with canonical `/edit` links and session status. |
| `editor_create_project` | `POST /editor/projects` | `editor:write` | 0 | Create a new standalone video project and return its canonical `/edit` link. |
| `editor_open_session` | `POST /editor/sessions/open` | `editor:write` | 0 | Open or reuse an editor session (`auto` or `freestyle`) for a project. |
| `editor_upload_start` | `POST /editor/uploads/start` | `editor:write` | 0 | Issue presigned Cloudflare R2 multipart PUT URLs for direct-to-R2 media upload. |
| `editor_upload_complete` | `POST /editor/uploads/complete` | `editor:write` | 0 (image) / 2/min (video) | Finalize a direct-to-R2 multipart upload and run media ingest/transcription. |
| `editor_upload_abort` | `POST /editor/uploads/abort` | `editor:write` | 0 | Abort an incomplete multipart upload and clean up the pending asset. |
| `editor_asset_status` | `GET /editor/assets/status` | `editor:read` | 0 | Check upload, ingest, and proxy readiness for an editor asset. |
| `editor_get_timeline` | `GET /editor/timeline` | `editor:read` | 0 | Read `editVersion`, transcript lines, pauses, uploaded assets, and current placements. |
| `editor_place_asset` | `POST /editor/placements` | `editor:write` | 0 | Place an uploaded video clip or image onto the timeline (`overlay` or `split`). |
| `editor_update_placement` | `POST /editor/placements/update` | `editor:write` | 0 | Move, trim, retime, or add transitions and zoom keyframes to a placement. |
| `editor_remove_placement` | `POST /editor/placements/remove` | `editor:write` | 0 | Remove a placement from the timeline. |
| `editor_cut` | `POST /editor/cut` | `editor:write` | 0 | Remove silence or unwanted time ranges from the main track. |
| `editor_inspect_frame` | `POST /editor/placements/frame` | `editor:read` | 0 | Render a 1600x900 JPEG proof frame with a 120 px coordinate grid for zoom/layout checks. |
| `editor_validate_vfx` | `POST /editor/vfx/validate` | `editor:write` | 1 | Validate a custom HyperFrames HTML callout or title card on the GPU browser validator. |
| `editor_add_vfx` | `POST /editor/vfx/add` | `editor:write` | 5 | Save a validated HyperFrames VFX asset or catalog entry and place it atomically. |
| `editor_undo_vfx` | `POST /editor/vfx/undo` | `editor:write` | 0 | Revert a VFX edit on the timeline. |
| `editor_list_review_notes` | `GET /editor/review-notes` | `editor:read` | 0 | Read timestamped reviewer comments left in Hitfactor Studio. |
| `editor_reply_review_note` | `POST /editor/review-notes/reply` | `editor:write` | 0 | Reply to or resolve a Studio review note thread. |
| `editor_export` | `POST /editor/export` | `editor:write` | 10 | Render a final 1080p MP4 export and return a signed 24-hour download URL. |

## Development & Testing

```bash
npm install
npm run typecheck
npm test
```

## License

MIT — see [LICENSE](./LICENSE).
