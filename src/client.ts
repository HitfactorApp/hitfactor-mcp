/**
 * Typed HTTP client for the Hitfactor Public REST API (/api/v1/*).
 */

export interface HitfactorClientConfig {
  /** Base REST URL, defaults to https://hitfactorapp.com/api/v1. */
  apiBaseUrl?: string
  /** Scoped Hitfactor API key (hf_live_...) sent via x-api-key. */
  apiKey?: string
  /** Request timeout in milliseconds, defaults to 120s. */
  timeoutMs?: number
  /** Optional custom fetch implementation for tests. */
  fetchFn?: typeof fetch
}

export interface HitfactorApiResponse {
  ok: boolean
  status: number
  body: unknown
  retryAfterSeconds?: number
  requestId?: string
}

export class HitfactorApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message)
    this.name = 'HitfactorApiError'
  }
}

export const DEFAULT_API_BASE_URL = 'https://hitfactorapp.com/api/v1'
export const DEFAULT_TIMEOUT_MS = 120_000

/**
 * Replaces `{paramName}` segments in a REST path template and returns both
 * the resolved path and the remaining unconsumed input arguments.
 */
export function resolveRestPath(
  pathTemplate: string,
  args: Record<string, unknown>,
): { path: string; remaining: Record<string, unknown> } {
  const remaining: Record<string, unknown> = { ...args }
  const path = pathTemplate.replace(/\{(\w+)\}/g, (_match, paramName: string) => {
    const raw = remaining[paramName]
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      throw new HitfactorApiError(400, 'invalid_input', `Missing required path parameter "${paramName}".`)
    }
    delete remaining[paramName]
    return encodeURIComponent(String(raw))
  })
  return { path, remaining }
}

function appendQueryParams(url: URL, params: Record<string, unknown>): void {
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          url.searchParams.append(key, String(item))
        }
      }
      continue
    }
    url.searchParams.set(key, String(value))
  }
}

export class HitfactorApiClient {
  private readonly apiBaseUrl: string
  private readonly apiKey: string | undefined
  private readonly timeoutMs: number
  private readonly fetchFn: typeof fetch

  constructor(config: HitfactorClientConfig = {}) {
    this.apiBaseUrl = (config.apiBaseUrl ?? process.env.HITFACTOR_API_BASE_URL ?? DEFAULT_API_BASE_URL)
      .trim()
      .replace(/\/+$/, '')
    this.apiKey = (config.apiKey ?? process.env.HITFACTOR_API_KEY)?.trim() || undefined
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS
    this.fetchFn = config.fetchFn ?? fetch
  }

  hasCredentials(): boolean {
    return Boolean(this.apiKey)
  }

  async request(options: {
    method: 'GET' | 'POST'
    pathTemplate: string
    args?: Record<string, unknown>
    idempotencyKey?: string
  }): Promise<HitfactorApiResponse> {
    if (!this.apiKey) {
      throw new HitfactorApiError(
        401,
        'missing_api_key',
        'HITFACTOR_API_KEY is not set. Create a scoped hf_live_ key at https://hitfactorapp.com (/<workspace>/api), or connect to the hosted OAuth 2.1 endpoint at https://hitfactorapp.com/api/v1/mcp. Setup guide: https://hitfactorapp.com/docs/api/mcp-setup',
      )
    }

    const { path, remaining } = resolveRestPath(options.pathTemplate, options.args ?? {})
    const url = new URL(`${this.apiBaseUrl}${path}`)

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'x-api-key': this.apiKey,
      'User-Agent': '@hitfactor/mcp/1.3.0',
    }
    if (options.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey
    }

    let body: string | undefined
    if (options.method === 'GET') {
      appendQueryParams(url, remaining)
    } else {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(remaining)
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const response = await this.fetchFn(url, {
        method: options.method,
        headers,
        body,
        signal: controller.signal,
      })

      const text = await response.text()
      let parsed: unknown = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text ? { raw: text } : null
      }

      const retryAfterRaw = response.headers.get('retry-after')
      const retryAfterSeconds = retryAfterRaw && /^\d+$/.test(retryAfterRaw) ? Number(retryAfterRaw) : undefined
      const requestId = response.headers.get('x-request-id') ?? undefined

      if (!response.ok) {
        const errObj =
          parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error?: unknown }).error === 'object'
            ? ((parsed as { error: Record<string, unknown> }).error ?? {})
            : {}
        const code = typeof errObj.code === 'string' ? errObj.code : `http_${response.status}`
        const message =
          typeof errObj.message === 'string'
            ? errObj.message
            : `Hitfactor REST API returned HTTP ${response.status} for ${options.method} ${path}.`
        const details =
          errObj.details && typeof errObj.details === 'object'
            ? (errObj.details as Record<string, unknown>)
            : undefined
        throw new HitfactorApiError(response.status, code, message, details, retryAfterSeconds)
      }

      return {
        ok: true,
        status: response.status,
        body: parsed,
        retryAfterSeconds,
        requestId,
      }
    } catch (error) {
      if (error instanceof HitfactorApiError) throw error
      if (error instanceof Error && error.name === 'AbortError') {
        throw new HitfactorApiError(504, 'timeout', `Request to ${options.method} ${path} timed out after ${this.timeoutMs}ms.`)
      }
      const message = error instanceof Error ? error.message : String(error)
      throw new HitfactorApiError(502, 'network_error', `Could not reach ${this.apiBaseUrl}${path}: ${message}`)
    } finally {
      clearTimeout(timer)
    }
  }
}
