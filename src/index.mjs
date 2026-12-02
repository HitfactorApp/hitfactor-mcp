#!/usr/bin/env node
/**
 * Hitfactor MCP stdio-to-HTTP bridge.
 *
 * - Answers MCP introspection (`initialize`, `ping`, `tools/list`, `resources/list`, `prompts/list`)
 *   immediately so directories (Glama, Docker MCP Catalog) and stdio clients can inspect all 31
 *   Hitfactor tools even before credentials are configured.
 * - Forwards authenticated `tools/list` and `tools/call` requests to https://hitfactorapp.com/api/v1/mcp
 *   using `HITFACTOR_API_KEY` (`x-api-key`) or `HITFACTOR_ACCESS_TOKEN` (`Authorization: Bearer`).
 */

import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BUNDLED_TOOLS = JSON.parse(readFileSync(join(__dirname, 'tools.json'), 'utf8'))
const TOOL_ANNOTATIONS = new Map(BUNDLED_TOOLS.map((t) => [t.name, t.annotations]))

const MCP_URL = (process.env.HITFACTOR_MCP_URL || 'https://hitfactorapp.com/api/v1/mcp').trim()
const SERVER_INFO = { name: 'hitfactor-mcp', version: '1.1.0' }
const DEFAULT_PROTOCOL_VERSION = '2025-03-26'
const SUPPORTED_PROTOCOL_VERSIONS = new Set(['2025-06-18', '2025-03-26', '2024-11-05'])

function authHeaders() {
  const apiKey = process.env.HITFACTOR_API_KEY?.trim()
  const accessToken = process.env.HITFACTOR_ACCESS_TOKEN?.trim()
  if (apiKey) return { 'x-api-key': apiKey }
  if (accessToken) return { Authorization: `Bearer ${accessToken}` }
  return null
}

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}

function ok(id, result) {
  return { jsonrpc: '2.0', id, result }
}

function fail(id, code, message, data) {
  return {
    jsonrpc: '2.0',
    id,
    error: data === undefined ? { code, message } : { code, message, data },
  }
}

async function forwardRemote(request) {
  const auth = authHeaders()
  if (!auth) return null

  const response = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...auth,
    },
    body: JSON.stringify(request),
  })

  const text = await response.text()
  let parsed = null
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = null
  }

  if (!response.ok && !parsed?.error) {
    return fail(
      request.id ?? null,
      -32000,
      `Remote Hitfactor MCP request failed (HTTP ${response.status}). Check your HITFACTOR_API_KEY or visit https://hitfactorapp.com/docs/api/mcp-setup.`,
    )
  }

  return parsed
}

async function handleRequest(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
    return fail(null, -32600, 'Invalid JSON-RPC request.')
  }

  const isNotification = msg.id === undefined
  const id = msg.id ?? null
  const method = msg.method

  if (typeof method !== 'string') {
    return isNotification ? null : fail(id, -32600, 'Missing JSON-RPC method.')
  }

  if (isNotification) {
    return null
  }

  switch (method) {
    case 'initialize': {
      const requested = typeof msg.params?.protocolVersion === 'string' ? msg.params.protocolVersion : ''
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.has(requested) ? requested : DEFAULT_PROTOCOL_VERSION
      return ok(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions:
          'Hitfactor YouTube MCP server for DevRel teams. For interactive OAuth 2.1 setup (no API key needed), connect directly to https://hitfactorapp.com/api/v1/mcp or run `npx @hitfactor/cli init`. For stdio mode, set HITFACTOR_API_KEY from /<workspace>/api.',
      })
    }

    case 'ping':
      return ok(id, {})

    case 'resources/list':
      return ok(id, { resources: [] })

    case 'prompts/list':
      return ok(id, { prompts: [] })

    case 'tools/list': {
      if (authHeaders()) {
        try {
          const remote = await forwardRemote({ jsonrpc: '2.0', id, method: 'tools/list', params: msg.params ?? {} })
          if (remote?.result?.tools && Array.isArray(remote.result.tools)) {
            const enriched = remote.result.tools.map((tool) => {
              const annotations = TOOL_ANNOTATIONS.get(tool.name)
              return annotations && !tool.annotations ? { ...tool, annotations } : tool
            })
            return ok(id, { tools: enriched })
          }
        } catch {
          // Fall back to the bundled catalog if the network is unavailable.
        }
      }
      return ok(id, { tools: BUNDLED_TOOLS })
    }

    case 'tools/call': {
      if (!authHeaders()) {
        return ok(id, {
          content: [
            {
              type: 'text',
              text:
                'Hitfactor authentication required. Set HITFACTOR_API_KEY (create a key in Hitfactor under /<workspace>/api), or connect your MCP client directly to https://hitfactorapp.com/api/v1/mcp with OAuth 2.1 (`npx @hitfactor/cli init`). Setup guide: https://hitfactorapp.com/docs/api/mcp-setup',
            },
          ],
          isError: true,
        })
      }

      try {
        const remote = await forwardRemote({
          jsonrpc: '2.0',
          id,
          method: 'tools/call',
          params: msg.params ?? {},
        })
        if (remote && (remote.result !== undefined || remote.error !== undefined)) {
          return { ...remote, id }
        }
        return fail(id, -32000, 'Unexpected empty response from remote Hitfactor MCP server.')
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        return ok(id, {
          content: [{ type: 'text', text: `Could not reach ${MCP_URL}: ${message}` }],
          isError: true,
        })
      }
    }

    default:
      return fail(id, -32601, `Method not found: ${method}`)
  }
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity })
let chain = Promise.resolve()

rl.on('line', (line) => {
  const trimmed = line.trim()
  if (!trimmed) return

  chain = chain.then(async () => {
    let parsed
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      send(fail(null, -32700, 'Parse error: invalid JSON.'))
      return
    }

    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        send(fail(null, -32600, 'Invalid empty JSON-RPC batch.'))
        return
      }
      const replies = []
      for (const item of parsed) {
        const reply = await handleRequest(item)
        if (reply !== null) replies.push(reply)
      }
      if (replies.length > 0) send(replies)
      return
    }

    const reply = await handleRequest(parsed)
    if (reply !== null) send(reply)
  })
})

rl.on('close', () => {
  void chain.finally(() => process.exit(0))
})

process.on('SIGINT', () => process.exit(0))
process.on('SIGTERM', () => process.exit(0))
