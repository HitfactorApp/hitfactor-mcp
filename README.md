# Hitfactor YouTube MCP Server

Built and maintained by **Hitfactor (https://hitfactorapp.com), the YouTube production system for DevRel teams**.

*(Note: Hitfactor at `hitfactorapp.com` is developer video production software and is separate from the `hitfactor.app` shooting sports app. Hitfactor is an independent software product and is not affiliated with or endorsed by YouTube or Google.)*

- **Landing page:** https://hitfactorapp.com/mcp
- **Setup guide:** https://hitfactorapp.com/docs/api/mcp-setup
- **API overview & reference:** https://hitfactorapp.com/docs/api/
- **OpenAPI 3.1 spec:** https://hitfactorapp.com/docs/api/openapi.json
- **Official MCP Registry ID:** `com.hitfactorapp/youtube-mcp`
- **Open prediction benchmark (`yt-bench`):** https://hitfactorapp.com/benchmark

## Remote Endpoint

- **URL:** `https://hitfactorapp.com/api/v1/mcp`
- **Transport:** Streamable HTTP JSON-RPC 2.0 (`initialize`, `ping`, `tools/list`, `tools/call`)
- **Authentication:** `x-api-key` header (`hf_live_...`) or OAuth 2.1 Bearer JWT (`public_api` scope)
- **RFC 9728 OAuth metadata:** `https://hitfactorapp.com/.well-known/oauth-protected-resource/api/v1/mcp`

## Quick Setup

### Claude Code (API Key)

```bash
claude mcp add --transport http hitfactor "https://hitfactorapp.com/api/v1/mcp" \
  --header "x-api-key: hf_live_your_api_key"
```

### Claude Code (OAuth 2.1)

```bash
claude mcp add --transport http hitfactor "https://hitfactorapp.com/api/v1/mcp"
```

### Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "hitfactor": {
      "url": "https://hitfactorapp.com/api/v1/mcp",
      "headers": {
        "x-api-key": "hf_live_your_api_key"
      }
    }
  }
}
```

For OAuth 2.1 in Cursor, omit the `headers` field.

### Claude.ai and ChatGPT (OAuth 2.1)

1. Open **Settings > Connectors** (or **MCP Settings** in ChatGPT).
2. Add a custom remote MCP server.
3. Enter `https://hitfactorapp.com/api/v1/mcp`.
4. Leave the API key blank and finish the OAuth sign-in flow.

## Tools (12 Live Today)

Pass a unique `requestId` (up to 255 characters) on billed tool calls to make retries idempotent (replays with the same `requestId` and inputs cost 0 extra credits). Long-running async tools return an `operationId` that you poll with `operation_get`.

| Tool | Mode | Scope | Credits | What it does |
|---|---|---|---:|---|
| `credits_balance` | Sync | None | 0 | Read organization credit balance and grant expiry dates. |
| `operation_get` | Sync | None | 0 | Read the status and result of an async operation. |
| `research_demand` | Sync | `research:read` | 1 | Query developer topic demand over `d30`, `d90`, and `d365` windows. |
| `research_radar` | Sync | `research:read` | 1 | Discover timely video concepts from breaking tech news sourced from dozens of developer feeds (GitHub, Hacker News, Reddit, X, Hugging Face, RSS, and more). |
| `analyze_channel_retention` | Sync | `retention:read` | 1 | Surface workspace retention patterns, 30-second hook signals, and steepest drop-offs for your authorized channel. |
| `rank_packages` | Sync | `packaging:write` | 2 / pair | Run swapped-order pairwise evaluation on 1 to 10 draft title or title-and-thumbnail pairs. |
| `generate_hooks` | Sync | `hooks:write` | 3 | Generate 30-second-capped spoken YouTube hooks. |
| `generate_titles` | Sync | `packaging:write` | 4 | Generate and score candidate YouTube titles conditioned on your workspace personas. |
| `critique_retention` | Async | `retention:read` | 8 | Critique a draft hook or script against your workspace retention signals and suggest rewrites. |
| `generate_thumbnail` | Async | `packaging:write` | 15 | Generate a draft thumbnail PNG using layout blueprints, brand context, and an optional headshot. |
| `ideate_concepts` | Async | `ideation:write` | 25 | Generate grounded video concepts from your workspace docs, breaking tech news across dozens of sources, and topic demand. |
| `generate_script` | Async | `scripts:write` | 100 | Generate a full technical YouTube script grounded in your workspace knowledge base and voice. |

## Coming Soon (In Development)

- **Full video editing via MCP:** Programmatic rough cuts, pacing edits, and technical overlays directly from your AI coding client.
- **Title and thumbnail A/B test management:** Create, monitor, and evaluate title and thumbnail experiments through MCP.
- **Extensive analytics:** Deeper channel, video, and audience performance breakdowns accessible directly to agents.

## License

MIT — see [LICENSE](./LICENSE).
