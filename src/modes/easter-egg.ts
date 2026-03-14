import type { InputJSON } from '../types'
import type { PRNG } from '../utils/prng'
import { appendToSource, type TransformResult } from '../utils/magic-string'

/**
 * Add a window.__injector (or window.__<label>) global and a window.tellMe() function
 * to the entry chunk.
 */
export function injectEasterEgg(
  code: string,
  input: InputJSON,
  rng: PRNG,
): TransformResult {
  const oneLiners = input.oneLiners ?? []
  if (oneLiners.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const label = input.metadata?.label ?? 'injector'
  const randomEntry = rng.pick(oneLiners)

  // Build the list of entries as a JSON array for tellMe()
  const entriesJSON = JSON.stringify(oneLiners)

  const easterEggCode = `
;(function() {
  if (typeof window !== 'undefined') {
    window.__${label} = ${JSON.stringify(randomEntry)};
    window.tellMe = function() {
      var entries = ${entriesJSON};
      var idx = Math.floor(Math.random() * entries.length);
      alert(entries[idx]);
    };
  }
})();`

  return appendToSource(code, easterEggCode)
}
