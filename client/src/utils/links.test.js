// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { initialsOf, isExternalUrl, isImageUrl } from './links.js'

describe('isExternalUrl', () => {
  it('accepts only http and https addresses', () => {
    expect(isExternalUrl('https://github.com/SushantSpk')).toBe(true)
    expect(isExternalUrl(' http://localhost:5173 ')).toBe(true)
    for (const value of ['#contact', '', null, 'javascript:alert(1)', 'mailto:hello@example.com', '/path']) {
      expect(isExternalUrl(value)).toBe(false)
    }
  })
})

describe('isImageUrl', () => {
  it('accepts web addresses and paths on this site, not other schemes', () => {
    expect(isImageUrl('https://example.com/photo.webp')).toBe(true)
    expect(isImageUrl('/assets/photo.webp')).toBe(true)
    expect(isImageUrl('//attacker.example/photo.webp')).toBe(false)
    expect(isImageUrl('javascript:alert(1)')).toBe(false)
    expect(isImageUrl('')).toBe(false)
  })
})

describe('initialsOf', () => {
  it('uses the first letters of the first two names', () => {
    expect(initialsOf('Sushant Sapkota')).toBe('SS')
    expect(initialsOf('  ada  lovelace byron ')).toBe('AL')
    expect(initialsOf(undefined)).toBe('')
  })
})
