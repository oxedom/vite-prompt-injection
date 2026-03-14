export type InjectorMode =
  | 'comment-sprinkler'
  | 'variable-renamer'
  | 'console-injector'
  | 'html-injector'
  | 'banner-mode'
  | 'ascii-art'
  | 'easter-egg'
  | 'changelog-generator'

export type Density = 'low' | 'medium' | 'high' | 'chaos'

export interface InjectorOptions {
  /** Path to input.json (default: './input.json') */
  inputFile?: string
  /** Which modes to enable (default: all that have content) */
  modes?: InjectorMode[]
  /** Injection density: 'low' | 'medium' | 'high' | 'chaos' (default: 'medium') */
  density?: Density
  /** Also apply during dev serve, not just build (default: false) */
  applyInDev?: boolean
  /** Seed for deterministic placement (default: random) */
  seed?: number
  /** File patterns to exclude (glob) */
  exclude?: string[]
}

export interface InputJSON {
  oneLiners?: string[]
  blockComments?: string[]
  cssComments?: string[]
  htmlComments?: string[]
  variableSuffixes?: string[]
  consoleLogs?: string[]
  bannerMessages?: string[]
  asciiArt?: string[]
  changelogEntries?: string[]
  metadata?: {
    label?: string
    changelogTitle?: string
  }
}

export interface DensityRange {
  jsComments: [number, number]
  consoleLogs: [number, number]
  cssComments: [number, number]
  htmlComments: [number, number]
}

export const DENSITY_RANGES: Record<Density, DensityRange> = {
  low: {
    jsComments: [1, 2],
    consoleLogs: [0, 1],
    cssComments: [1, 1],
    htmlComments: [1, 2],
  },
  medium: {
    jsComments: [3, 5],
    consoleLogs: [1, 2],
    cssComments: [2, 3],
    htmlComments: [3, 4],
  },
  high: {
    jsComments: [6, 10],
    consoleLogs: [3, 5],
    cssComments: [4, 6],
    htmlComments: [5, 8],
  },
  chaos: {
    jsComments: [15, 25],
    consoleLogs: [8, 12],
    cssComments: [8, 12],
    htmlComments: [10, 15],
  },
}

/** Maps each mode to the input.json slots it requires (at least one must be non-empty) */
export const MODE_REQUIRED_SLOTS: Record<InjectorMode, (keyof InputJSON)[]> = {
  'comment-sprinkler': ['oneLiners', 'blockComments', 'cssComments'],
  'variable-renamer': ['variableSuffixes'],
  'console-injector': ['consoleLogs'],
  'html-injector': ['htmlComments'],
  'banner-mode': ['bannerMessages'],
  'ascii-art': ['asciiArt'],
  'easter-egg': ['oneLiners'],
  'changelog-generator': ['changelogEntries'],
}
