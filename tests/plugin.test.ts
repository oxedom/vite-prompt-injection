import { describe, it, expect } from 'vitest'
import injector from '../src/index'

describe('plugin', () => {
  it('exports a function that returns a plugin object', () => {
    const plugin = injector()

    expect(plugin.name).toBe('vite-plugin-injector')
    expect(plugin.enforce).toBe('post')
    expect(plugin.apply).toBe('build')
  })

  it('omits apply when applyInDev is true', () => {
    const plugin = injector({ applyInDev: true })

    expect(plugin.apply).toBeUndefined()
  })

  it('has the expected hooks', () => {
    const plugin = injector()

    expect(plugin.buildStart).toBeDefined()
    expect(plugin.renderChunk).toBeDefined()
    expect(plugin.generateBundle).toBeDefined()
    expect(plugin.transformIndexHtml).toBeDefined()
  })
})
