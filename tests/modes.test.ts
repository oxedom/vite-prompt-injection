import { describe, it, expect } from 'vitest'
import { createPRNG } from '../src/utils/prng'
import { sprinkleJSComments, sprinkleCSSComments } from '../src/modes/comment-sprinkler'
import { renameVariables } from '../src/modes/variable-renamer'
import { injectConsoleLogs } from '../src/modes/console-injector'
import { injectHtmlComments } from '../src/modes/html-injector'
import { addBanner } from '../src/modes/banner-mode'
import { injectAsciiArtJS, injectAsciiArtCSS } from '../src/modes/ascii-art'
import { injectEasterEgg } from '../src/modes/easter-egg'
import { generateChangelog } from '../src/modes/changelog-generator'
import type { InputJSON } from '../src/types'

const sampleInput: InputJSON = {
  oneLiners: ['// Test joke 1', '// Test joke 2'],
  blockComments: ['/* Block comment */'],
  cssComments: ['/* CSS joke */'],
  htmlComments: ['<!-- HTML joke -->'],
  variableSuffixes: ['testSuffix', 'anotherSuffix'],
  consoleLogs: ["console.log('test');"],
  bannerMessages: ['// BANNER'],
  asciiArt: ['  _____\n |     |\n |_____|\n'],
  changelogEntries: ['- Test change 1', '- Test change 2'],
  metadata: {
    label: 'testLabel',
    changelogTitle: 'Test Changelog',
  },
}

describe('comment-sprinkler', () => {
  it('injects JS comments into code', () => {
    const code = `import foo from 'bar'\n\nconst x = 1\n\nfunction hello() {\n  return 42\n}\n`
    const rng = createPRNG(42)
    const result = sprinkleJSComments(code, sampleInput, 'medium', rng)

    // Should have injected at least one comment
    const hasComment =
      result.code.includes('// Test joke') || result.code.includes('/* Block comment */')
    expect(hasComment).toBe(true)
    expect(result.map).toBeDefined()
  })

  it('is a no-op with empty slots', () => {
    const code = 'const x = 1'
    const rng = createPRNG(42)
    const result = sprinkleJSComments(code, {}, 'medium', rng)
    expect(result.code).toBe(code)
  })

  it('injects CSS comments', () => {
    const css = `body { margin: 0; }\n\n.foo { color: red; }\n`
    const rng = createPRNG(42)
    const result = sprinkleCSSComments(css, sampleInput, 'medium', rng)
    expect(result).toContain('/* CSS joke */')
  })
})

describe('variable-renamer', () => {
  it('renames local variables', () => {
    const code = 'const counter = 0;\nlet message = "hello";\n'
    const rng = createPRNG(42)
    const result = renameVariables(code, sampleInput, 'medium', rng)

    expect(result.code).not.toBe(code)
    // Should contain a suffixed variable name
    const hasSuffix =
      result.code.includes('testSuffix') || result.code.includes('anotherSuffix')
    expect(hasSuffix).toBe(true)
  })

  it('is a no-op with empty suffixes', () => {
    const code = 'const counter = 0;'
    const rng = createPRNG(42)
    const result = renameVariables(code, {}, 'medium', rng)
    expect(result.code).toBe(code)
  })
})

describe('console-injector', () => {
  it('injects console.log into function bodies', () => {
    const code = 'function hello() {\n  return 1;\n}\n'
    const rng = createPRNG(42)
    const result = injectConsoleLogs(code, sampleInput, 'medium', rng)

    expect(result.code).toContain("console.log('test');")
  })

  it('is a no-op with empty logs', () => {
    const code = 'function hello() { return 1; }'
    const rng = createPRNG(42)
    const result = injectConsoleLogs(code, {}, 'medium', rng)
    expect(result.code).toBe(code)
  })

  it('wraps in try/catch in chaos mode', () => {
    const code = 'function hello() {\n  return 1;\n}\n'
    const rng = createPRNG(42)
    const result = injectConsoleLogs(code, sampleInput, 'chaos', rng)

    if (result.code !== code) {
      expect(result.code).toContain('try')
      expect(result.code).toContain('catch')
    }
  })
})

describe('html-injector', () => {
  it('injects HTML comments', () => {
    const html = `<!DOCTYPE html>
<html>
<head><title>Test</title></head>
<body>
  <div id="app"></div>
</body>
</html>`
    const rng = createPRNG(42)
    const result = injectHtmlComments(html, sampleInput, 'medium', rng)

    expect(result).toContain('<!-- HTML joke -->')
    expect(result).toContain('data-injector="true"')
  })

  it('is a no-op with empty comments', () => {
    const html = '<html><body></body></html>'
    const rng = createPRNG(42)
    const result = injectHtmlComments(html, {}, 'medium', rng)
    expect(result).toBe(html)
  })
})

describe('banner-mode', () => {
  it('prepends a banner to code', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = addBanner(code, sampleInput, rng)

    expect(result.code).toMatch(/^\/\/ BANNER/)
    expect(result.code).toContain('const x = 1;')
  })

  it('is a no-op with empty banners', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = addBanner(code, {}, rng)
    expect(result.code).toBe(code)
  })
})

describe('ascii-art', () => {
  it('injects ASCII art into JS', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = injectAsciiArtJS(code, sampleInput, 'medium', rng)

    expect(result.code).toContain('/*')
    expect(result.code).toContain('_____')
  })

  it('injects ASCII art into CSS', () => {
    const css = 'body { margin: 0; }'
    const rng = createPRNG(42)
    const result = injectAsciiArtCSS(css, sampleInput, rng)

    expect(result).toContain('/*')
    expect(result).toContain('_____')
  })

  it('is a no-op with empty art', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = injectAsciiArtJS(code, {}, 'medium', rng)
    expect(result.code).toBe(code)
  })
})

describe('easter-egg', () => {
  it('injects window global and tellMe function', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = injectEasterEgg(code, sampleInput, rng)

    expect(result.code).toContain('window.__testLabel')
    expect(result.code).toContain('window.tellMe')
    expect(result.code).toContain('alert')
  })

  it('uses default label when metadata is missing', () => {
    const code = 'const x = 1;'
    const input: InputJSON = { oneLiners: ['// test'] }
    const rng = createPRNG(42)
    const result = injectEasterEgg(code, input, rng)

    expect(result.code).toContain('window.__injector')
  })

  it('is a no-op with empty oneLiners', () => {
    const code = 'const x = 1;'
    const rng = createPRNG(42)
    const result = injectEasterEgg(code, {}, rng)
    expect(result.code).toBe(code)
  })
})

describe('changelog-generator', () => {
  it('generates a CHANGELOG.md', () => {
    const rng = createPRNG(42)
    const result = generateChangelog(sampleInput, 'medium', rng)

    expect(result).not.toBeNull()
    expect(result).toContain('# Test Changelog')
    expect(result).toContain('- Test change 1')
    expect(result).toContain('- Test change 2')
  })

  it('generates 50+ entries in chaos mode', () => {
    const rng = createPRNG(42)
    const result = generateChangelog(sampleInput, 'chaos', rng)

    expect(result).not.toBeNull()
    const entryCount = (result!.match(/^- /gm) || []).length
    expect(entryCount).toBeGreaterThanOrEqual(50)
  })

  it('returns null with empty entries', () => {
    const rng = createPRNG(42)
    const result = generateChangelog({}, 'medium', rng)
    expect(result).toBeNull()
  })

  it('uses default title when metadata is missing', () => {
    const rng = createPRNG(42)
    const input: InputJSON = { changelogEntries: ['- entry'] }
    const result = generateChangelog(input, 'medium', rng)

    expect(result).toContain('# Changelog')
  })
})

describe('deterministic builds', () => {
  it('same seed produces same output', () => {
    const code = `import foo from 'bar'\n\nconst x = 1\n\nfunction hello() {\n  return 42\n}\n`

    const rng1 = createPRNG(42)
    const result1 = sprinkleJSComments(code, sampleInput, 'medium', rng1)

    const rng2 = createPRNG(42)
    const result2 = sprinkleJSComments(code, sampleInput, 'medium', rng2)

    expect(result1.code).toBe(result2.code)
  })
})
