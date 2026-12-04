/**
 * Constructs the Hitfactor MCP Server instance backed by @modelcontextprotocol/sdk
 * and the Hitfactor Public REST API (/api/v1/*).
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import {
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { HitfactorApiClient, type HitfactorClientConfig } from './client.js'
import { HITFACTOR_TOOLS } from './tools/catalog.js'
import { executeHitfactorTool } from './tools/executor.js'

export const SERVER_NAME = 'hitfactor-mcp'
export const SERVER_VERSION = '1.3.0'

export function createHitfactorServer(config: HitfactorClientConfig = {}): Server {
  const client = new HitfactorApiClient(config)

  const server = new Server(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
      instructions:
        'Hitfactor YouTube MCP server for DevRel teams. Set HITFACTOR_API_KEY (hf_live_...) from /<workspace>/api to invoke the Hitfactor REST API over stdio, or connect directly to https://hitfactorapp.com/api/v1/mcp for OAuth 2.1.',
    },
  )

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: HITFACTOR_TOOLS.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      annotations: tool.annotations,
    })),
  }))

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const args = (request.params.arguments ?? {}) as Record<string, unknown>
    const result = await executeHitfactorTool(client, request.params.name, args)
    return {
      content: result.content,
      ...(result.structuredContent ? { structuredContent: result.structuredContent } : {}),
      isError: result.isError,
    }
  })

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [],
  }))

  server.setRequestHandler(ListPromptsRequestSchema, async () => ({
    prompts: [],
  }))

  return server
}
