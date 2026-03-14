import type { InputJSON, Density } from '../types'
import type { PRNG } from '../utils/prng'
import { prependToSource, type TransformResult } from '../utils/magic-string'
import MagicString from 'magic-string'

/**
 * Rename local variable declarations by appending random suffixes.
 * Uses regex-based approach on bundled output — only renames const/let/var
 * declarations that appear to be local (not exported).
 */
export function renameVariables(
  code: string,
  input: InputJSON,
  density: Density,
  rng: PRNG,
): TransformResult {
  const suffixes = input.variableSuffixes ?? []
  if (suffixes.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const s = new MagicString(code)
  // Match local variable declarations (not preceded by 'export')
  // Pattern: (const|let|var) <identifier> (= | ; | , | in | of)
  const declRegex = /(?<!export\s+)(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=[=;,])/g

  let match
  const renames: Array<{ name: string; start: number; end: number; suffix: string }> = []

  while ((match = declRegex.exec(code)) !== null) {
    const varName = match[1]
    // Skip very short names (likely loop vars), underscore-prefixed (private convention),
    // and common framework variables
    if (varName.length < 3 || varName.startsWith('_')) continue

    let suffix: string
    if (density === 'chaos') {
      // Stack multiple suffixes
      const count = rng.nextInt(2, 3)
      suffix = rng.pickN(suffixes, count).join('_')
    } else {
      suffix = rng.pick(suffixes)
    }

    const nameStart = match.index + match[0].indexOf(varName)
    const nameEnd = nameStart + varName.length

    renames.push({ name: varName, start: nameStart, end: nameEnd, suffix })
  }

  // Apply renames — for each declaration, also rename all usages in the code
  // We do a simple find-and-replace for each variable name with word boundaries
  for (const rename of renames) {
    const newName = `${rename.name}_${rename.suffix}`
    // Use word-boundary aware replacement
    const usageRegex = new RegExp(`\\b${rename.name}\\b`, 'g')
    let usageMatch
    const positions: Array<{ start: number; end: number }> = []

    while ((usageMatch = usageRegex.exec(code)) !== null) {
      positions.push({
        start: usageMatch.index,
        end: usageMatch.index + rename.name.length,
      })
    }

    // Apply replacements in reverse order to maintain positions
    // But with MagicString we can apply them in any order since it tracks original positions
    for (const pos of positions) {
      try {
        s.overwrite(pos.start, pos.end, newName)
      } catch {
        // Position may overlap with another rename; skip
      }
    }
  }

  if (renames.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  return {
    code: s.toString(),
    map: s.generateMap({ hires: true }),
  }
}
