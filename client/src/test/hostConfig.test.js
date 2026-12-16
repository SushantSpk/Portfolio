// @vitest-environment node
// The hosting config lives outside src/, so nothing else would notice if these files drifted apart.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (relativePath) => readFileSync(new URL(relativePath, import.meta.url), 'utf8')

const indexHtml = read('../../index.html')
const headersFile = read('../../public/_headers')
const redirectsFile = read('../../public/_redirects')
const vercel = JSON.parse(read('../../../vercel.json'))

const vercelHeader = (key) =>
  vercel.headers.flatMap((rule) => rule.headers).find((header) => header.key === key)?.value
const cspFromHeadersFile = headersFile.match(/^\s*Content-Security-Policy: (.+)$/m)?.[1].trim()

describe('hosting config', () => {
  it('uses the same Content-Security-Policy on every host', () => {
    expect(cspFromHeadersFile).toBeTruthy()
    expect(cspFromHeadersFile).toBe(vercelHeader('Content-Security-Policy'))
  })

  it('allows the inline theme script by its exact hash', () => {
    const inlineScripts = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1])
    expect(inlineScripts).toHaveLength(1)
    const hash = `'sha256-${createHash('sha256').update(inlineScripts[0]).digest('base64')}'`
    expect(vercelHeader('Content-Security-Policy')).toContain(hash)
  })

  it('blocks framing and script injection', () => {
    const csp = vercelHeader('Content-Security-Policy')
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("object-src 'none'")
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/)
  })

  it('serves the admin app for every /admin URL', () => {
    expect(vercel.rewrites).toContainEqual({ source: '/admin/(.*)', destination: '/admin.html' })
    expect(redirectsFile).toMatch(/^\/admin\/\*\s+\/admin\.html\s+200$/m)
  })
})
