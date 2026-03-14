import type { InputJSON, Density } from '../types'
import { DENSITY_RANGES } from '../types'
import type { PRNG } from '../utils/prng'
import type { HtmlTagDescriptor } from 'vite'

/**
 * Generate HTML tag descriptors for injecting comments into index.html.
 */
export function generateHtmlInjections(
  input: InputJSON,
  density: Density,
  rng: PRNG,
): HtmlTagDescriptor[] {
  const comments = input.htmlComments ?? []
  if (comments.length === 0) return []

  const range = DENSITY_RANGES[density].htmlComments
  const count = rng.nextInt(range[0], range[1])
  const selected = rng.pickN(comments, count)

  const tags: HtmlTagDescriptor[] = []

  for (let i = 0; i < selected.length; i++) {
    const comment = selected[i]
    // Distribute comments across different positions
    const positions: Array<'head' | 'body' | 'head-prepend' | 'body-prepend'> = [
      'head',
      'body',
      'head-prepend',
      'body-prepend',
    ]
    const injectTo = positions[i % positions.length]

    tags.push({
      tag: 'meta',
      injectTo,
      children: comment,
    })
  }

  // Also inject a hidden div if we have comments
  if (comments.length > 0) {
    tags.push({
      tag: 'div',
      attrs: {
        style: 'display:none',
        'data-injector': 'true',
      },
      children: rng.pick(comments),
      injectTo: 'body',
    })
  }

  return tags
}

/**
 * Inject HTML comments directly into HTML string content.
 * Used as an alternative approach that modifies the raw HTML.
 */
export function injectHtmlComments(
  html: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): string {
  const comments = input.htmlComments ?? []
  if (comments.length === 0) return html

  const range = DENSITY_RANGES[density].htmlComments
  const count = rng.nextInt(range[0], range[1])
  const selected = rng.pickN(comments, count)

  let result = html

  // Inject comments at various positions
  const injectionPoints = [
    { search: '<head>', position: 'after' as const },
    { search: '</head>', position: 'before' as const },
    { search: '<body', position: 'before' as const },
    { search: '</body>', position: 'before' as const },
  ]

  for (let i = 0; i < selected.length; i++) {
    const comment = selected[i]
    const point = injectionPoints[i % injectionPoints.length]
    const idx = result.indexOf(point.search)
    if (idx !== -1) {
      if (point.position === 'after') {
        const insertPos = idx + point.search.length
        result = result.slice(0, insertPos) + '\n  ' + comment + result.slice(insertPos)
      } else {
        result = result.slice(0, idx) + comment + '\n  ' + result.slice(idx)
      }
    }
  }

  // Add hidden div
  const bodyCloseIdx = result.indexOf('</body>')
  if (bodyCloseIdx !== -1) {
    const hiddenDiv = `<div style="display:none" data-injector="true">${rng.pick(comments)}</div>\n  `
    result = result.slice(0, bodyCloseIdx) + hiddenDiv + result.slice(bodyCloseIdx)
  }

  return result
}
