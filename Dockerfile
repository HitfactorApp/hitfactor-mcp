# Hitfactor YouTube MCP server (TypeScript + @modelcontextprotocol/sdk)
#
#   docker build -t hitfactor-mcp .
#   docker run -i --rm -e HITFACTOR_API_KEY="hf_live_..." hitfactor-mcp

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; \
    else npm install --no-audit --no-fund; fi

COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev --no-audit --no-fund && npm cache clean --force

FROM node:22-alpine

LABEL io.modelcontextprotocol.server.name="com.hitfactorapp/youtube-mcp" \
      org.opencontainers.image.title="Hitfactor YouTube MCP Server" \
      org.opencontainers.image.description="Official open-source MCP server for the Hitfactor YouTube REST API" \
      org.opencontainers.image.source="https://github.com/HitfactorApp/hitfactor-mcp" \
      org.opencontainers.image.documentation="https://hitfactorapp.com/docs/api/mcp-setup" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production
WORKDIR /app

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json LICENSE server.json glama.json ./

USER node

ENTRYPOINT ["node", "dist/index.js"]
