import MagicString from 'magic-string'

export interface TransformResult {
  code: string
  map: ReturnType<MagicString['generateMap']>
}

/**
 * Prepend content to the beginning of a source string, returning code + sourcemap.
 */
export function prependToSource(source: string, content: string): TransformResult {
  const s = new MagicString(source)
  s.prepend(content + '\n')
  return {
    code: s.toString(),
    map: s.generateMap({ hires: true }),
  }
}

/**
 * Append content to the end of a source string, returning code + sourcemap.
 */
export function appendToSource(source: string, content: string): TransformResult {
  const s = new MagicString(source)
  s.append('\n' + content)
  return {
    code: s.toString(),
    map: s.generateMap({ hires: true }),
  }
}

/**
 * Insert content at specific positions in a source string.
 * Positions are byte offsets. Content is inserted AFTER each position.
 * Positions should be sorted in ascending order.
 */
export function insertAtPositions(
  source: string,
  insertions: Array<{ pos: number; content: string }>,
): TransformResult {
  const s = new MagicString(source)
  // Process in reverse order to maintain position validity
  const sorted = [...insertions].sort((a, b) => b.pos - a.pos)
  for (const { pos, content } of sorted) {
    if (pos >= 0 && pos <= source.length) {
      s.appendLeft(pos, content)
    }
  }
  return {
    code: s.toString(),
    map: s.generateMap({ hires: true }),
  }
}
