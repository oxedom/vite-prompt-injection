import type { InputJSON, Density } from '../types'
import { DENSITY_RANGES } from '../types'
import type { PRNG } from '../utils/prng'
import { insertAtPositions, type TransformResult } from '../utils/magic-string'

/**
 * Find positions in JS/TS code where comments can be safely inserted:
 * - After import blocks
 * - Between function declarations
 * - Before return statements
 */
function findJSInsertionPoints(code: string): number[] {
  const points: number[] = []
  const lines = code.split('\n')
  let offset = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    // After import statements
    if (trimmed.startsWith('import ') && i + 1 < lines.length) {
      const nextTrimmed = lines[i + 1]?.trim() ?? ''
      if (!nextTrimmed.startsWith('import ')) {
        points.push(offset + line.length + 1)
      }
    }

    // Before function declarations
    if (
      trimmed.startsWith('function ') ||
      trimmed.startsWith('const ') ||
      trimmed.startsWith('export function ') ||
      trimmed.startsWith('export default function') ||
      trimmed.startsWith('export const ')
    ) {
      if (offset > 0) {
        points.push(offset)
      }
    }

    // Before return statements
    if (trimmed.startsWith('return ') || trimmed === 'return') {
      points.push(offset)
    }

    offset += line.length + 1 // +1 for newline
  }

  return points
}

/**
 * Find positions in CSS code where comments can be inserted:
 * - Between rule blocks (after closing braces)
 */
function findCSSInsertionPoints(code: string): number[] {
  const points: number[] = []
  const regex = /\}\s*\n/g
  let match
  while ((match = regex.exec(code)) !== null) {
    points.push(match.index + match[0].length)
  }
  return points
}

/**
 * Apply comment sprinkling to a JS chunk.
 */
export function sprinkleJSComments(
  code: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): TransformResult {
  const comments = [
    ...(input.oneLiners ?? []),
    ...(input.blockComments ?? []),
  ]
  if (comments.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const range = DENSITY_RANGES[density].jsComments
  const count = rng.nextInt(range[0], range[1])
  const points = findJSInsertionPoints(code)

  if (points.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const selectedPoints = rng.pickN(points, Math.min(count, points.length))
  const uniquePoints = [...new Set(selectedPoints)].sort((a, b) => a - b)

  const insertions = uniquePoints.map((pos) => ({
    pos,
    content: '\n' + rng.pick(comments) + '\n',
  }))

  return insertAtPositions(code, insertions)
}

/**
 * Apply comment sprinkling to CSS content.
 */
export function sprinkleCSSComments(
  code: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): string {
  const comments = input.cssComments ?? []
  if (comments.length === 0) return code

  const range = DENSITY_RANGES[density].cssComments
  const count = rng.nextInt(range[0], range[1])
  const points = findCSSInsertionPoints(code)

  if (points.length === 0) return code

  const selectedPoints = rng.pickN(points, Math.min(count, points.length))
  const uniquePoints = [...new Set(selectedPoints)].sort((a, b) => b - a)

  let result = code
  for (const pos of uniquePoints) {
    const comment = rng.pick(comments)
    result = result.slice(0, pos) + comment + '\n' + result.slice(pos)
  }

  return result
}
