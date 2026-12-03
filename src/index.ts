#!/usr/bin/env node
/**
 * Stdio entrypoint for the Hitfactor YouTube MCP Server.
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createHitfactorServer } from './server.js'

async function main(): Promise<void> {
  const server = createHitfactorServer()
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((error) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error)
  process.stderr.write(`hitfactor-mcp fatal error: ${message}\n`)
  process.exit(1)
})
