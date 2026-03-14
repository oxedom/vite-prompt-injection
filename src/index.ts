import type { Plugin } from 'vite'
import type { OutputAsset, OutputChunk } from 'rollup'
import type { InjectorOptions, InputJSON, InjectorMode, Density } from './types'
import { loadInputJSON, resolveActiveModes, shouldExclude } from './utils/content-loader'
import { createPRNG, type PRNG } from './utils/prng'
import { sprinkleJSComments, sprinkleCSSComments } from './modes/comment-sprinkler'
import { renameVariables } from './modes/variable-renamer'
import { injectConsoleLogs } from './modes/console-injector'
import { injectHtmlComments } from './modes/html-injector'
import { addBanner } from './modes/banner-mode'
import { injectAsciiArtJS, injectAsciiArtCSS } from './modes/ascii-art'
import { injectEasterEgg } from './modes/easter-egg'
import { generateChangelog } from './modes/changelog-generator'

export type { InjectorOptions, InjectorMode, Density, InputJSON }

export default function injector(options: InjectorOptions = {}): Plugin {
  const {
    inputFile = './input.json',
    density = 'medium',
    applyInDev = false,
    seed,
    exclude = [],
  } = options

  let input: InputJSON = {}
  let activeModes: InjectorMode[] = []
  let rng: PRNG
  let picomatchFn: ((pattern: string) => (str: string) => boolean) | undefined

  function isActive(mode: InjectorMode): boolean {
    return activeModes.includes(mode)
  }

  function isExcluded(id: string): boolean {
    if (!id || exclude.length === 0) return false
    // Skip node_modules always
    if (id.includes('node_modules')) return true
    return shouldExclude(id, exclude, picomatchFn)
  }

  const plugin: Plugin = {
    name: 'vite-plugin-injector',
    enforce: 'post',

    buildStart() {
      rng = createPRNG(seed)
      const root = process.cwd()
      input = loadInputJSON(inputFile, root)
      activeModes = resolveActiveModes(options, input)

      if (activeModes.length === 0) {
        console.log('[vite-plugin-injector] No active modes — plugin is a no-op.')
      } else {
        console.log(
          `[vite-plugin-injector] Active modes: ${activeModes.join(', ')} (density: ${density})`,
        )
      }

      // Try to load picomatch for glob exclusion
      try {
        picomatchFn = require('picomatch')
      } catch {
        // picomatch not available — exclusion patterns won't work
      }
    },

    renderChunk(code, chunk) {
      if (isExcluded(chunk.fileName)) return null

      let currentCode = code
      let currentMap: any = null

      // Banner mode — prepend banner
      if (isActive('banner-mode')) {
        const result = addBanner(currentCode, input, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      // ASCII art for JS
      if (isActive('ascii-art')) {
        const result = injectAsciiArtJS(currentCode, input, density, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      // Comment sprinkler for JS
      if (isActive('comment-sprinkler')) {
        const result = sprinkleJSComments(currentCode, input, density, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      // Console injector
      if (isActive('console-injector')) {
        const result = injectConsoleLogs(currentCode, input, density, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      // Variable renamer
      if (isActive('variable-renamer')) {
        const result = renameVariables(currentCode, input, density, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      // Easter egg — only for entry chunks
      if (isActive('easter-egg') && chunk.isEntry) {
        const result = injectEasterEgg(currentCode, input, rng)
        if (result.map) {
          currentCode = result.code
          currentMap = result.map
        }
      }

      if (currentCode !== code) {
        return { code: currentCode, map: currentMap }
      }

      return null
    },

    generateBundle(_options, bundle) {
      // Process CSS files — comment sprinkler and ASCII art
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (!fileName.endsWith('.css')) continue
        if (isExcluded(fileName)) continue

        const source = (asset as OutputAsset).source
        if (typeof source !== 'string') continue

        let modified = source

        if (isActive('comment-sprinkler')) {
          modified = sprinkleCSSComments(modified, input, density, rng)
        }

        if (isActive('ascii-art')) {
          modified = injectAsciiArtCSS(modified, input, rng)
        }

        if (modified !== source) {
          ;(asset as OutputAsset).source = modified
        }
      }

      // Changelog generator — emit a new asset
      if (isActive('changelog-generator')) {
        const changelog = generateChangelog(input, density, rng)
        if (changelog) {
          this.emitFile({
            type: 'asset',
            fileName: 'CHANGELOG.md',
            source: changelog,
          })
        }
      }
    },

    transformIndexHtml(html) {
      if (!isActive('html-injector')) return html
      return injectHtmlComments(html, input, density, rng)
    },
  }

  // Apply only during build unless applyInDev is true
  if (!applyInDev) {
    plugin.apply = 'build'
  }

  return plugin
}
