import { describe, it, expect } from 'vitest'
import { resolveActiveModes, shouldExclude } from '../src/utils/content-loader'
import type { InputJSON, InjectorOptions } from '../src/types'

describe('resolveActiveModes', () => {
  it('returns all modes that have content when no modes specified', () => {
    const input: InputJSON = {
      oneLiners: ['// hello'],
      consoleLogs: ['console.log("hi")'],
      changelogEntries: ['- entry'],
    }
    const options: InjectorOptions = {}
    const modes = resolveActiveModes(options, input)

    expect(modes).toContain('comment-sprinkler')
    expect(modes).toContain('console-injector')
    expect(modes).toContain('easter-egg')
    expect(modes).toContain('changelog-generator')
    expect(modes).not.toContain('variable-renamer')
    expect(modes).not.toContain('ascii-art')
  })

  it('respects explicit mode selection', () => {
    const input: InputJSON = {
      oneLiners: ['// hello'],
      consoleLogs: ['console.log("hi")'],
    }
    const options: InjectorOptions = { modes: ['comment-sprinkler'] }
    const modes = resolveActiveModes(options, input)

    expect(modes).toEqual(['comment-sprinkler'])
  })

  it('returns empty when no content slots match requested modes', () => {
    const input: InputJSON = {}
    const options: InjectorOptions = { modes: ['comment-sprinkler'] }
    const modes = resolveActiveModes(options, input)

    expect(modes).toEqual([])
  })

  it('returns empty for fully empty input', () => {
    const input: InputJSON = {}
    const options: InjectorOptions = {}
    const modes = resolveActiveModes(options, input)

    expect(modes).toEqual([])
  })
})

describe('shouldExclude', () => {
  it('returns false when no patterns', () => {
    expect(shouldExclude('foo.js', [])).toBe(false)
  })

  it('uses picomatch when provided', () => {
    const mockPicomatch = (pattern: string) => (str: string) =>
      str.includes(pattern.replace('*', ''))

    expect(shouldExclude('vendor/lib.js', ['vendor'], mockPicomatch)).toBe(true)
    expect(shouldExclude('src/main.js', ['vendor'], mockPicomatch)).toBe(false)
  })
})
