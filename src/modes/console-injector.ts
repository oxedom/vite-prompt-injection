import type { InputJSON, Density } from '../types'
import { DENSITY_RANGES } from '../types'
import type { PRNG } from '../utils/prng'
import { insertAtPositions, type TransformResult } from '../utils/magic-string'

/**
 * Find function body openings (after `{`) in JS code.
 */
function findFunctionBodies(code: string): number[] {
  const points: number[] = []
  // Match function declarations, arrow functions, and method definitions
  const regex = /(?:function\s*\w*\s*\([^)]*\)|(?:\([^)]*\)|[a-zA-Z_$]\w*)\s*=>)\s*\{/g
  let match
  while ((match = regex.exec(code)) !== null) {
    // Position right after the opening brace
    const bracePos = code.indexOf('{', match.index + match[0].length - 1)
    if (bracePos !== -1) {
      points.push(bracePos + 1)
    }
  }
  return points
}

/**
 * Inject console.log statements at the top of function bodies.
 */
export function injectConsoleLogs(
  code: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): TransformResult {
  const logs = input.consoleLogs ?? []
  if (logs.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const range = DENSITY_RANGES[density].consoleLogs
  const count = rng.nextInt(range[0], range[1])
  const points = findFunctionBodies(code)

  if (points.length === 0 || count === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const selectedPoints = rng.pickN(points, Math.min(count, points.length))
  const uniquePoints = [...new Set(selectedPoints)]

  const insertions = uniquePoints.map((pos) => {
    let logStatement = rng.pick(logs)

    if (density === 'chaos') {
      // Wrap in try/catch where catch also logs
      const catchLog = rng.pick(logs)
      logStatement = `try { ${logStatement} } catch(e) { ${catchLog} }`
    }

    return { pos, content: '\n' + logStatement + '\n' }
  })

  return insertAtPositions(code, insertions)
}
