import { describe, it, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { HitfactorApiClient, resolveRestPath } from '../dist/client.js'
import { HITFACTOR_TOOLS } from '../dist/tools/catalog.js'
import { executeHitfactorTool } from '../dist/tools/executor.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ENTRYPOINT = join(__dirname, '..', 'dist', 'index.js')

describe('Hitfactor REST MCP server', () => {
  const captured = []
  const mockApi = createServer((req, res) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const rawBody = Buffer.concat(chunks).toString('utf8')
      captured.push({
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: rawBody ? JSON.parse(rawBody) : null,
      })

      if (req.url === '/api/v1/credits/balance') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { availableCredits: 420 }, meta: { creditsCharged: 0 } }))
        return
      }
      if (req.url?.startsWith('/api/v1/operations/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { operationId: 'apiop_123', status: 'succeeded' } }))
        return
      }
      if (req.url === '/api/v1/research/demand') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { topics: [{ topic: 'postgres' }] }, meta: { creditsCharged: 1 } }))
        return
      }
      if (req.url === '/api/v1/research/search') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            data: { query: 'postgres vs sqlite', mode: 'answer', resultCount: 1, citations: [] },
            meta: { creditsCharged: 1 },
          }),
        )
        return
      }
      if (req.url === '/api/v1/research/excerpt') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            data: {
              youtubeId: 'dQw4w9WgXcQ',
              videoTitle: 'Demo',
              channelTitle: 'DevLab',
              publishedAt: '2026-10-01T00:00:00Z',
              latestViews: 10000,
              startSeconds: 60,
              endSeconds: 150,
              url: 'https://youtu.be/dQw4w9WgXcQ?t=60',
              text: 'Bounded excerpt text.',
              truncated: false,
            },
            meta: { creditsCharged: 1 },
          }),
        )
        return
      }
      if (req.url === '/api/v1/research/mentions') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            data: {
              term: 'Cursor',
              windowDays: 90,
              minViews: 500,
              totalMatchingSegments: 100,
              shareOfVoice: [],
              topMentions: [],
            },
            meta: { creditsCharged: 1 },
          }),
        )
        return
      }
      if (req.url?.startsWith('/api/v1/analytics/videos')) {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { dataFreshness: { analyticsDelayHours: 48 }, videos: [] }, meta: { creditsCharged: 0 } }))
        return
      }
      if (req.url === '/api/v1/analytics/channel') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { dataFreshness: { analyticsDelayHours: 48 }, channel: { title: 'Test' } }, meta: { creditsCharged: 0 } }))
        return
      }
      if (req.url === '/api/v1/analytics/video') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { dataFreshness: { analyticsDelayHours: 48, isWithin48HourDelayWindow: true } }, meta: { creditsCharged: 0 } }))
        return
      }
      if (req.url?.startsWith('/api/v1/editor/projects')) {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ data: { projects: [] } }))
        return
      }
      res.writeHead(402, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: { code: 'insufficient_credits', message: 'Not enough credits.' } }))
    })
  })

  let baseUrl = ''
  const ready = new Promise((resolve) => {
    mockApi.listen(0, '127.0.0.1', () => {
      const addr = mockApi.address()
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`
      resolve()
    })
  })

  after(() => {
    mockApi.close()
  })

  it('registers all 36 Hitfactor REST tools with JSON Schemas, outputSchema, and annotations', () => {
    assert.equal(HITFACTOR_TOOLS.length, 36)
    for (const tool of HITFACTOR_TOOLS) {
      assert.ok(tool.name.length > 0)
      assert.ok(tool.description.length > 10)
      assert.equal(tool.inputSchema.type, 'object')
      assert.equal(tool.outputSchema.type, 'object')
      assert.ok(tool.outputSchema.properties.data, `Missing outputSchema.data on ${tool.name}`)
      assert.ok(tool.outputSchema.properties.meta, `Missing outputSchema.meta on ${tool.name}`)
      for (const [paramName, paramSpec] of Object.entries(tool.inputSchema.properties)) {
        assert.ok(
          typeof paramSpec?.description === 'string' && paramSpec.description.trim().length > 0,
          `Missing description on ${tool.name}.${paramName}`,
        )
      }
      assert.ok(tool.restPath.startsWith('/'))
      assert.ok(typeof tool.annotations.title === 'string' && tool.annotations.title.length > 0)
      assert.equal(typeof tool.annotations.readOnlyHint, 'boolean')
    }
    for (const name of ['list_channel_videos', 'analyze_channel', 'analyze_video']) {
      const tool = HITFACTOR_TOOLS.find((t) => t.name === name)
      assert.ok(tool, `Missing analytics tool ${name}`)
      assert.equal(tool.scope, 'analytics:read')
      assert.equal(tool.annotations.readOnlyHint, true)
      assert.equal(tool.annotations.destructiveHint, false)
    }
  })

  it('resolves REST path parameters and removes them from remaining args', () => {
    const out = resolveRestPath('/operations/{operationId}', { operationId: 'apiop_abc', extra: true })
    assert.equal(out.path, '/operations/apiop_abc')
    assert.deepEqual(out.remaining, { extra: true })
  })

  it('routes GET, path params, query params, and POST + Idempotency-Key to the REST API', async () => {
    await ready
    const client = new HitfactorApiClient({ apiBaseUrl: baseUrl, apiKey: 'hf_live_test_key' })

    const balance = await executeHitfactorTool(client, 'credits_balance', {})
    assert.equal(balance.isError, false)
    assert.equal(balance.structuredContent?.data?.availableCredits, 420)

    const op = await executeHitfactorTool(client, 'operation_get', { operationId: 'apiop_123' })
    assert.equal(op.isError, false)
    assert.equal(captured.at(-1).url, '/api/v1/operations/apiop_123')
    assert.equal(captured.at(-1).headers['x-api-key'], 'hf_live_test_key')

    const demand = await executeHitfactorTool(client, 'research_demand', {
      query: 'postgres',
      limit: 5,
      requestId: 'req-idem-001',
    })
    assert.equal(demand.isError, false)
    assert.equal(captured.at(-1).method, 'POST')
    assert.equal(captured.at(-1).headers['idempotency-key'], 'req-idem-001')
    assert.deepEqual(captured.at(-1).body, { query: 'postgres', limit: 5 })

    const rag = await executeHitfactorTool(client, 'search_youtube', {
      query: 'postgres vs sqlite',
      mode: 'answer',
      limit: 5,
      requestId: 'req-rag-001',
    })
    assert.equal(rag.isError, false)
    assert.equal(captured.at(-1).method, 'POST')
    assert.equal(captured.at(-1).url, '/api/v1/research/search')
    assert.equal(captured.at(-1).headers['idempotency-key'], 'req-rag-001')
    assert.deepEqual(captured.at(-1).body, { query: 'postgres vs sqlite', mode: 'answer', limit: 5 })

    const excerpt = await executeHitfactorTool(client, 'get_youtube_excerpt', {
      youtubeId: 'dQw4w9WgXcQ',
      timestampSeconds: 105,
      windowSeconds: 90,
    })
    assert.equal(excerpt.isError, false)
    assert.equal(captured.at(-1).url, '/api/v1/research/excerpt')
    assert.deepEqual(captured.at(-1).body, { youtubeId: 'dQw4w9WgXcQ', timestampSeconds: 105, windowSeconds: 90 })

    const mentions = await executeHitfactorTool(client, 'research_mentions', {
      term: 'Cursor',
      compareTerms: ['Claude Code'],
      maxAgeDays: 90,
    })
    assert.equal(mentions.isError, false)
    assert.equal(captured.at(-1).url, '/api/v1/research/mentions')
    assert.deepEqual(captured.at(-1).body, { term: 'Cursor', compareTerms: ['Claude Code'], maxAgeDays: 90 })

    const projects = await executeHitfactorTool(client, 'editor_list_projects', { limit: 10 })
    assert.equal(projects.isError, false)
    assert.equal(captured.at(-1).url, '/api/v1/editor/projects?limit=10')

    const videos = await executeHitfactorTool(client, 'list_channel_videos', {
      publishedAfter: '2026-11-30',
      limit: 5,
    })
    assert.equal(videos.isError, false)
    assert.equal(captured.at(-1).method, 'GET')
    assert.equal(captured.at(-1).url, '/api/v1/analytics/videos?publishedAfter=2026-11-30&limit=5')

    const channel = await executeHitfactorTool(client, 'analyze_channel', { recentVideosLimit: 8 })
    assert.equal(channel.isError, false)
    assert.equal(captured.at(-1).method, 'POST')
    assert.deepEqual(captured.at(-1).body, { recentVideosLimit: 8 })

    const video = await executeHitfactorTool(client, 'analyze_video', { latest: true })
    assert.equal(video.isError, false)
    assert.equal(captured.at(-1).method, 'POST')
    assert.deepEqual(captured.at(-1).body, { latest: true })
  })

  it('returns structured MCP errors when API key is missing or API returns 402', async () => {
    await ready
    const unauthed = new HitfactorApiClient({ apiBaseUrl: baseUrl, apiKey: '' })
    const missing = await executeHitfactorTool(unauthed, 'credits_balance', {})
    assert.equal(missing.isError, true)
    assert.match(missing.content[0].text, /missing_api_key/)

    const authed = new HitfactorApiClient({ apiBaseUrl: baseUrl, apiKey: 'hf_live_test_key' })
    const denied = await executeHitfactorTool(authed, 'generate_script', { concept: 'demo' })
    assert.equal(denied.isError, true)
    assert.match(denied.content[0].text, /insufficient_credits/)
  })

  it('completes real MCP stdio initialize, ping, and tools/list handshake', async () => {
    const child = spawn(process.execPath, [ENTRYPOINT], { stdio: ['pipe', 'pipe', 'pipe'] })
    const lines = []
    let buffer = ''

    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString('utf8')
      const parts = buffer.split('\n')
      buffer = parts.pop() ?? ''
      for (const line of parts) {
        if (line.trim()) lines.push(JSON.parse(line))
      }
    })

    const send = (msg) => child.stdin.write(`${JSON.stringify(msg)}\n`)
    send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'test-client', version: '1.0.0' },
      },
    })
    send({ jsonrpc: '2.0', method: 'notifications/initialized' })
    send({ jsonrpc: '2.0', id: 2, method: 'ping' })
    send({ jsonrpc: '2.0', id: 3, method: 'tools/list' })

    await new Promise((resolve, reject) => {
      const deadline = setTimeout(() => reject(new Error(`Timed out waiting for 3 replies; got ${lines.length}`)), 5000)
      const poll = setInterval(() => {
        if (lines.length >= 3) {
          clearTimeout(deadline)
          clearInterval(poll)
          resolve()
        }
      }, 25)
    })

    child.stdin.end()
    await new Promise((resolve) => child.on('exit', resolve))

    const initReply = lines.find((m) => m.id === 1)
    const pingReply = lines.find((m) => m.id === 2)
    const listReply = lines.find((m) => m.id === 3)

    assert.equal(initReply.result.serverInfo.name, 'hitfactor-mcp')
    assert.deepEqual(pingReply.result, {})
    assert.equal(listReply.result.tools.length, 36)
    for (const tool of listReply.result.tools) {
      assert.equal(tool.outputSchema?.type, 'object', `Missing stdio outputSchema on ${tool.name}`)
      assert.ok(tool.annotations?.title, `Missing stdio annotations.title on ${tool.name}`)
    }
  })
})
