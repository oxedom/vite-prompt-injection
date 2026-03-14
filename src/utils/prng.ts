/**
 * Mulberry32 — a simple seeded 32-bit PRNG.
 * Returns a function that produces a float in [0, 1) on each call.
 */
export function mulberry32(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface PRNG {
  /** Returns a float in [0, 1) */
  next(): number
  /** Returns an integer in [min, max] inclusive */
  nextInt(min: number, max: number): number
  /** Pick a random element from an array */
  pick<T>(arr: T[]): T
  /** Pick n random elements (with replacement) */
  pickN<T>(arr: T[], n: number): T[]
  /** Shuffle array in place */
  shuffle<T>(arr: T[]): T[]
}

export function createPRNG(seed?: number): PRNG {
  const rng = mulberry32(seed ?? Date.now())

  return {
    next: rng,
    nextInt(min: number, max: number): number {
      return Math.floor(rng() * (max - min + 1)) + min
    },
    pick<T>(arr: T[]): T {
      return arr[Math.floor(rng() * arr.length)]
    },
    pickN<T>(arr: T[], n: number): T[] {
      const result: T[] = []
      for (let i = 0; i < n; i++) {
        result.push(arr[Math.floor(rng() * arr.length)])
      }
      return result
    },
    shuffle<T>(arr: T[]): T[] {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      return arr
    },
  }
}
