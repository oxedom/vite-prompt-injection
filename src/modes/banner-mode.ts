import type { InputJSON } from '../types'
import type { PRNG } from '../utils/prng'
import { prependToSource, type TransformResult } from '../utils/magic-string'

/**
 * Prepend a banner message at the top of a JS chunk.
 */
export function addBanner(
  code: string,
  input: InputJSON,
  rng: PRNG,
): TransformResult {
  const banners = input.bannerMessages ?? []
  if (banners.length === 0) {
    return { code, map: null as unknown as TransformResult['map'] }
  }

  const banner = rng.pick(banners)
  return prependToSource(code, banner)
}
