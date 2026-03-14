import type { InputJSON, Density } from '../types'
import type { PRNG } from '../utils/prng'
import { prependToSource, insertAtPositions, type TransformResult } from '../utils/magic-string'

/**
 * Wrap ASCII art in JS comment syntax.
 */
function wrapJSComment(art: string): string {
  const lines = art.split('\n')
  return '/*\n' + lines.map((l) => ' * ' + l).join('\n') + '\n */'
}

/**
 * Wrap ASCII art in CSS comment syntax.
 */
function wrapCSSComment(art: string): string {
  const lines = art.split('\n')
  return '/*\n' + lines.map((l) => ' * ' + l).join('\n') + '\n */'
}

/**
 * Inject ASCII art into the top of a JS chunk.
 * In chaos mode, also inject between functions.
 */
export function injectAsciiArtJS(
  code: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): TransformResult {
  const art = input.asciiArt ?? []
  if (art.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const selected = rng.pick(art)
  const wrapped = wrapJSComment(selected)

  if (density === 'chaos') {
    // Find function boundaries and inject art between them
    const funcRegex = /\n(?=function\s|const\s|export\s)/g
    let match
    const points: number[] = [0] // Always at the top
    while ((match = funcRegex.exec(code)) !== null) {
      points.push(match.index)
    }
    const insertions = points.map((pos) => ({
      pos,
      content: '\n' + wrapJSComment(rng.pick(art)) + '\n',
    }))
    return insertAtPositions(code, insertions)
  }

  return prependToSource(code, wrapped)
}

/**
 * Inject ASCII art into CSS content.
 */
export function injectAsciiArtCSS(
  code: string,
  input: InputJSON,
  rng: PRNG,
): string {
  const art = input.asciiArt ?? []
  if (art.length === 0) return code

  const selected = rng.pick(art)
  return wrapCSSComment(selected) + '\n' + code
}
