// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getProjects, sendContactMessage } from './portfolioApi.js'

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

afterEach(() => vi.unstubAllGlobals())

describe('portfolioApi', () => {
  it('returns the parsed response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse([{ id: 1 }])))
    await expect(getProjects()).resolves.toEqual([{ id: 1 }])
  })

  it('posts the contact form as JSON', async () => {
    const fetch = vi.fn(async () => jsonResponse({ message: 'Message received.' }, 201))
    vi.stubGlobal('fetch', fetch)
    await sendContactMessage({ name: 'Test' })

    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/api\/contact$/)
    expect(options.method).toBe('POST')
    expect(options.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(options.body)).toEqual({ name: 'Test' })
  })

  it('throws errors shaped like axios errors, with the server message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ error: 'Validation failed' }, 400)))
    const error = await sendContactMessage({}).catch((caught) => caught)
    expect(error.message).toBe('Validation failed')
    expect(error.response).toEqual({ status: 400, data: { error: 'Validation failed' } })
  })
})
