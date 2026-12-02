# Hitfactor YouTube MCP server (stdio proxy for https://hitfactorapp.com/api/v1/mcp)
#
#   docker build -t hitfactor-mcp .
#   docker run -i --rm -e HITFACTOR_API_KEY hitfactor-mcp
#
# For interactive clients (OpenCode, Claude Code, Cursor, VS Code, Claude.ai, ChatGPT),
# connect directly to https://hitfactorapp.com/api/v1/mcp over Streamable HTTP with OAuth 2.1
# or run `npx @hitfactor/cli init`.

FROM node:22-alpine

LABEL io.modelcontextprotocol.server.name="com.hitfactorapp/youtube-mcp" \
      org.opencontainers.image.title="Hitfactor YouTube MCP Server" \
      org.opencontainers.image.description="Official Hitfactor MCP server for YouTube research, packaging, retention, scripts, and demo video editing" \
      org.opencontainers.image.source="https://github.com/HitFactorApp/hitfactor-mcp" \
      org.opencontainers.image.documentation="https://hitfactorapp.com/docs/api/mcp-setup" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production
WORKDIR /app

COPY --chown=node:node package.json LICENSE server.json glama.json ./
COPY --chown=node:node src ./src

USER node

ENTRYPOINT ["node", "src/index.mjs"]
