import type { InputJSON, Density } from '../types'
import type { PRNG } from '../utils/prng'

/**
 * Generate a CHANGELOG.md content from input entries.
 */
export function generateChangelog(
  input: InputJSON,
  density: Density,
  rng: PRNG,
): string | null {
  const entries = input.changelogEntries ?? []
  if (entries.length === 0) return null

  const title = input.metadata?.changelogTitle ?? 'Changelog'
  const date = new Date().toISOString().split('T')[0]

  let selectedEntries: string[]

  if (density === 'chaos') {
    // In chaos mode, generate 50+ entries by repeating and shuffling
    selectedEntries = []
    while (selectedEntries.length < 50) {
      selectedEntries.push(...rng.shuffle([...entries]))
    }
  } else {
    selectedEntries = [...entries]
  }

  const lines = [
    `# ${title}`,
    '',
    `## v1.0.0 — ${date}`,
    '',
    ...selectedEntries,
    '',
  ]

  return lines.join('\n')
}
