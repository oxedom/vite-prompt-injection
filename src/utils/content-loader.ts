import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import type { InputJSON, InjectorMode, InjectorOptions } from '../types'
import { MODE_REQUIRED_SLOTS } from '../types'

const KNOWN_KEYS = new Set([
  'oneLiners',
  'blockComments',
  'cssComments',
  'htmlComments',
  'variableSuffixes',
  'consoleLogs',
  'bannerMessages',
  'asciiArt',
  'changelogEntries',
  'metadata',
])

export function loadInputJSON(inputFile: string, projectRoot: string): InputJSON {
  const filePath = resolve(projectRoot, inputFile)

  if (!existsSync(filePath)) {
    // Try the bundled default
    const defaultPath = resolve(__dirname, '..', 'input.json')
    if (existsSync(defaultPath)) {
      return JSON.parse(readFileSync(defaultPath, 'utf-8'))
    }
    console.warn(`[vite-plugin-injector] input file not found: ${filePath}, using empty config`)
    return {}
  }

  const raw = JSON.parse(readFileSync(filePath, 'utf-8'))
  validateInput(raw)
  return raw
}

function validateInput(raw: Record<string, unknown>): void {
  for (const key of Object.keys(raw)) {
    if (!KNOWN_KEYS.has(key)) {
      console.warn(`[vite-plugin-injector] unrecognized key in input.json: "${key}"`)
    }
  }
}

/**
 * Returns the list of modes that should be active based on options and available content.
 */
export function resolveActiveModes(
  options: InjectorOptions,
  input: InputJSON,
): InjectorMode[] {
  const allModes = Object.keys(MODE_REQUIRED_SLOTS) as InjectorMode[]
  const requestedModes = options.modes ?? allModes

  return requestedModes.filter((mode) => {
    const requiredSlots = MODE_REQUIRED_SLOTS[mode]
    // Mode is active if at least one of its required slots has content
    return requiredSlots.some((slot) => {
      const value = input[slot]
      return Array.isArray(value) && value.length > 0
    })
  })
}

/**
 * Check if a file path should be excluded based on glob patterns.
 */
export function shouldExclude(
  filePath: string,
  excludePatterns: string[],
  picomatchFn?: (pattern: string) => (str: string) => boolean,
): boolean {
  if (!excludePatterns.length) return false
  if (!picomatchFn) return false

  return excludePatterns.some((pattern) => {
    const matcher = picomatchFn(pattern)
    return matcher(filePath)
  })
}
