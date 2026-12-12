import type { CharacterReading } from '@shared/types'

/**
 * Zip a reading list onto the original string.
 * Providers sometimes skip punctuation, so a pair is consumed only when its character matches.
 */
export function alignReadings(
  text: string,
  pairs: ReadonlyArray<readonly [string, string | null | undefined]>,
): CharacterReading[] {
  const readings: CharacterReading[] = []
  let pairIndex = 0

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index] ?? ''
    const pair = pairs[pairIndex]
    if (pair && pair[0] === char) {
      const syllable = typeof pair[1] === 'string' && pair[1].trim() ? pair[1].trim() : null
      readings.push({ index, char, jyutping: syllable })
      pairIndex += 1
    } else {
      readings.push({ index, char, jyutping: null })
    }
  }

  return readings
}

/** True when most Chinese characters received a syllable. Used to reject a misaligned API payload. */
export function readingsLookAligned(text: string, readings: readonly CharacterReading[]): boolean {
  let chinese = 0
  let filled = 0
  for (const reading of readings) {
    if (!/[\u3400-\u9FFF]/.test(reading.char)) continue
    chinese += 1
    if (reading.jyutping) filled += 1
  }
  if (chinese === 0) return true
  return filled >= Math.ceil(chinese * 0.6)
}
