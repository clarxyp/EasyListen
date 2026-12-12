import { describe, expect, it } from 'vitest'
import { SAMPLE_TEXT } from '@shared/sample'
import { pronounceFromPairs } from '@services/pronunciation/pronounceFromPairs'
import { GLOSSARY } from '@services/translation/glossary'

const SAMPLE_PAIRS: Array<[string, string]> = [
  ['請', 'cing2'],
  ['提', 'tai4'],
  ['供', 'gung1'],
  ['個', 'go3'],
  ['人', 'jan4'],
  ['履', 'lei5'],
  ['歷', 'lik6'],
  ['表', 'biu2'],
]

describe('pronounceFromPairs', () => {
  it('builds the sample reading and word syllables', () => {
    const pronunciation = pronounceFromPairs(SAMPLE_TEXT, SAMPLE_PAIRS, GLOSSARY)
    expect(pronunciation.jyutping).toBe('cing2 tai4 gung1 go3 jan4 lei5 lik6 biu2')
    expect(pronunciation.words.map((word) => [word.text, word.jyutping])).toEqual([
      ['請提供', 'cing2 tai4 gung1'],
      ['個人', 'go3 jan4'],
      ['履歷表', 'lei5 lik6 biu2'],
    ])
    expect(pronunciation.characters).toHaveLength(SAMPLE_TEXT.length)
    expect(pronunciation.characters[0]).toEqual({ index: 0, char: '請', jyutping: 'cing2' })
  })

  it('splits a word-sized reading across its characters', () => {
    const pronunciation = pronounceFromPairs('請提供', [['請提供', 'cing2 tai4 gung1']], GLOSSARY)
    expect(pronunciation.jyutping).toBe('cing2 tai4 gung1')
  })

  it('keeps Latin text in the reading line', () => {
    const pronunciation = pronounceFromPairs('Hello 香港', [['香', 'hoeng1'], ['港', 'gong2']], GLOSSARY)
    expect(pronunciation.jyutping).toBe('Hello hoeng1 gong2')
  })
})
