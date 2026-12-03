# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `1.1.x` | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability in `@hitfactor/mcp` or the hosted Hitfactor MCP server (`https://hitfactorapp.com/api/v1/mcp`), please email **support@hitfactorapp.com** with a clear description and reproduction steps.

Do not open a public GitHub issue for security reports. We acknowledge reports within one business day and coordinate disclosure once a fix is deployed.

## Credential Hygiene

- For interactive clients (OpenCode, Claude Code, Cursor, VS Code, Claude.ai, ChatGPT), prefer OAuth 2.1 over static API keys.
- Never commit `HITFACTOR_API_KEY` (`hf_live_...`) to source control or paste it into chat prompts or URLs.
- Rotate or revoke keys anytime in Hitfactor under `/<workspace>/api`.
