import { describe, it, expect } from 'vitest'
import { createPRNG, mulberry32 } from '../src/utils/prng'

describe('PRNG', () => {
  it('produces deterministic output with the same seed', () => {
    const rng1 = createPRNG(42)
    const rng2 = createPRNG(42)

    const values1 = Array.from({ length: 10 }, () => rng1.next())
    const values2 = Array.from({ length: 10 }, () => rng2.next())

    expect(values1).toEqual(values2)
  })

  it('produces different output with different seeds', () => {
    const rng1 = createPRNG(42)
    const rng2 = createPRNG(99)

    const values1 = Array.from({ length: 10 }, () => rng1.next())
    const values2 = Array.from({ length: 10 }, () => rng2.next())

    expect(values1).not.toEqual(values2)
  })

  it('nextInt returns values in range', () => {
    const rng = createPRNG(42)
    for (let i = 0; i < 100; i++) {
      const val = rng.nextInt(3, 7)
      expect(val).toBeGreaterThanOrEqual(3)
      expect(val).toBeLessThanOrEqual(7)
    }
  })

  it('pick returns an element from the array', () => {
    const rng = createPRNG(42)
    const arr = ['a', 'b', 'c']
    for (let i = 0; i < 20; i++) {
      expect(arr).toContain(rng.pick(arr))
    }
  })

  it('pickN returns the correct number of elements', () => {
    const rng = createPRNG(42)
    const arr = ['a', 'b', 'c']
    const result = rng.pickN(arr, 5)
    expect(result).toHaveLength(5)
    result.forEach((item) => expect(arr).toContain(item))
  })

  it('shuffle returns all elements', () => {
    const rng = createPRNG(42)
    const arr = [1, 2, 3, 4, 5]
    const shuffled = rng.shuffle([...arr])
    expect(shuffled).toHaveLength(5)
    expect(shuffled.sort()).toEqual([1, 2, 3, 4, 5])
  })
})
