/**
 * Executes an MCP tool invocation against the Hitfactor REST API and formats
 * both successful responses and typed API errors for MCP clients.
 */

import { HitfactorApiClient, HitfactorApiError } from '../client.js'
import { HITFACTOR_TOOL_MAP } from './catalog.js'

export interface McpToolCallResult {
  content: Array<{ type: 'text'; text: string }>
  structuredContent?: Record<string, unknown>
  isError: boolean
}

function extractIdempotencyKey(args: Record<string, unknown>): {
  idempotencyKey?: string
  restArgs: Record<string, unknown>
} {
  const { requestId, ...restArgs } = args
  if (requestId === undefined) {
    return { restArgs }
  }
  if (typeof requestId !== 'string' || requestId.trim().length === 0 || requestId.trim().length > 255) {
    throw new HitfactorApiError(
      400,
      'invalid_input',
      'requestId must be a non-empty string of at most 255 characters.',
    )
  }
  return { idempotencyKey: requestId.trim(), restArgs }
}

function formatApiError(err: HitfactorApiError): McpToolCallResult {
  const payload: Record<string, unknown> = {
    error: {
      code: err.code,
      status: err.status,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
      ...(err.retryAfterSeconds !== undefined ? { retryAfterSeconds: err.retryAfterSeconds } : {}),
    },
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    isError: true,
  }
}

export async function executeHitfactorTool(
  client: HitfactorApiClient,
  toolName: string,
  rawArgs: Record<string, unknown> = {},
): Promise<McpToolCallResult> {
  const tool = HITFACTOR_TOOL_MAP.get(toolName)
  if (!tool) {
    return formatApiError(new HitfactorApiError(404, 'unknown_tool', `Unknown Hitfactor tool: ${toolName}`))
  }

  try {
    const { idempotencyKey, restArgs } = extractIdempotencyKey(rawArgs)
    const response = await client.request({
      method: tool.restMethod,
      pathTemplate: tool.restPath,
      args: restArgs,
      idempotencyKey,
    })

    const structured =
      response.body && typeof response.body === 'object' && !Array.isArray(response.body)
        ? (response.body as Record<string, unknown>)
        : { data: response.body }

    return {
      content: [{ type: 'text', text: JSON.stringify(structured, null, 2) }],
      structuredContent: structured,
      isError: false,
    }
  } catch (error) {
    if (error instanceof HitfactorApiError) {
      return formatApiError(error)
    }
    const message = error instanceof Error ? error.message : String(error)
    return formatApiError(new HitfactorApiError(500, 'internal_error', message))
  }
}
