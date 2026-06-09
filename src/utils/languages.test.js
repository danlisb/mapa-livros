import { describe, it, expect } from 'vitest'
import { resolveLanguage } from './languages'

describe('resolveLanguage', () => {
  it('maps a divergent MARC code to its ISO 639-3 code and English name', () => {
    expect(resolveLanguage('fre')).toEqual({ code: 'fra', name: 'french' })
    expect(resolveLanguage('ger')).toEqual({ code: 'deu', name: 'german' })
  })

  it('maps a code that is identical in both standards', () => {
    expect(resolveLanguage('eng')).toEqual({ code: 'eng', name: 'english' })
    expect(resolveLanguage('por')).toEqual({ code: 'por', name: 'portuguese' })
  })

  it('is case-insensitive', () => {
    expect(resolveLanguage('ENG')).toEqual({ code: 'eng', name: 'english' })
  })

  it('returns null for unknown, empty or missing codes', () => {
    expect(resolveLanguage('xyz')).toBeNull()
    expect(resolveLanguage('')).toBeNull()
    expect(resolveLanguage(undefined)).toBeNull()
  })
})
