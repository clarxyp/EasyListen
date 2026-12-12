import { describe, expect, it } from 'vitest'
import { readConfig } from '@services/config'
import { createLessonServices } from '@services/createLessonServices'
import { explainText } from '@services/lesson/explainText'
import { SAMPLE_JYUTPING, SAMPLE_TEXT, SAMPLE_TRANSLATION, SAMPLE_WORDS } from '@shared/sample'

/**
 * Acceptance check for the offline prototype.
 * The product example must render with no API key and no network.
 */
describe('sample lesson', () => {
  it('matches the brief for 請提供個人履歷表', async () => {
    const services = createLessonServices(readConfig({}))
    const card = await explainText(SAMPLE_TEXT, services)

    expect(card.mode).toBe('cantonese')
    expect(card.text).toBe(SAMPLE_TEXT)
    expect(card.jyutping).toBe(SAMPLE_JYUTPING)
    expect(card.translation).toBe(SAMPLE_TRANSLATION)
    expect(card.translationSource).toBe('glossary')
    expect(card.notice).toBeNull()
    expect(card.words.map((word) => ({ text: word.text, gloss: word.gloss }))).toEqual(
      SAMPLE_WORDS.map((word) => ({ text: word.text, gloss: word.gloss })),
    )
    expect(card.characters.filter((item) => item.jyutping).map((item) => item.jyutping).join(' ')).toBe(SAMPLE_JYUTPING)
  })
})
