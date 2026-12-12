import { describe, expect, it } from 'vitest'
import { NOTICE_OPENAI_FAILED, NOTICE_TRANSLATING, NOTICE_TRUNCATED } from '@shared/messages'
import { MAX_CAPTURE_LENGTH } from '@shared/types'
import type { LessonServices, PronunciationService, TranslationService } from '@services/contracts'
import { explainText } from '@services/lesson/explainText'
import { createGlossaryTranslation } from '@services/translation/glossaryTranslation'
import { SAMPLE_TEXT, SAMPLE_TRANSLATION } from '@shared/sample'

function pronunciationFor(text: string): PronunciationService {
  return {
    async pronounce(value) {
      return {
        jyutping: 'aa1',
        characters: [{ index: 0, char: value[0] ?? '', jyutping: 'aa1' }],
        words: [{ text, start: 0, end: value.length, jyutping: 'aa1' }],
      }
    },
  }
}

describe('explainText', () => {
  it('returns the built-in sentence for the sample without calling a remote translator', async () => {
    let remoteCalls = 0
    const remote: TranslationService = {
      latency: 'remote',
      async translate() {
        remoteCalls += 1
        throw new Error('should not be called for a known sentence')
      },
    }
    const services: LessonServices = {
      pronunciation: pronunciationFor(SAMPLE_TEXT),
      glossary: createGlossaryTranslation(),
      translation: remote,
    }

    const card = await explainText(SAMPLE_TEXT, services)
    expect(remoteCalls).toBe(0)
    expect(card.translation).toBe(SAMPLE_TRANSLATION)
    expect(card.translationSource).toBe('glossary')
    expect(card.notice).toBeNull()
  })

  it('previews a glossary card before a remote translation resolves', async () => {
    const seen: string[] = []
    let release: (value: void) => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const services: LessonServices = {
      pronunciation: pronunciationFor('香港'),
      glossary: createGlossaryTranslation(),
      translation: {
        latency: 'remote',
        async translate(request) {
          await gate
          return {
            translation: 'Hong Kong.',
            words: request.words.map((word) => ({ text: word.text, gloss: 'Hong Kong' })),
            source: 'openai',
            notice: null,
          }
        },
      },
    }

    const pending = explainText('香港', services, {
      onPreview: (card) => {
        seen.push(card.notice ?? '')
        expect(card.translation).toBeNull()
        expect(card.jyutping).toBe('aa1')
      },
    })
    // The preview is scheduled after the local glossary promise, and before the remote call unblocks.
    await new Promise((resolve) => setImmediate(resolve))
    expect(seen).toEqual([NOTICE_TRANSLATING])
    release()
    const card = await pending
    expect(card.translation).toBe('Hong Kong.')
    expect(card.translationSource).toBe('openai')
    expect(card.words[0]?.gloss).toBe('Hong Kong')
  })

  it('keeps glossary glosses when the remote call fails', async () => {
    const services: LessonServices = {
      pronunciation: pronunciationFor('香港'),
      glossary: createGlossaryTranslation(),
      translation: {
        latency: 'remote',
        async translate() {
          throw new Error('offline')
        },
      },
    }
    const card = await explainText('香港', services)
    expect(card.translation).toBeNull()
    expect(card.notice).toBe(NOTICE_OPENAI_FAILED)
    expect(card.words[0]?.gloss).toBe('Hong Kong')
  })

  it('puts a full sentence under the card after the local phrase list misses', async () => {
    const seen: string[] = []
    const card = await explainText(
      '甲乙丙',
      {
        pronunciation: pronunciationFor('甲乙丙'),
        glossary: createGlossaryTranslation(),
        translation: createGlossaryTranslation(),
        sentence: {
          async translate() {
            return 'First, second, third.'
          },
        },
      },
      {
        onPreview: (preview) => {
          seen.push(preview.translation ?? '')
        },
      },
    )
    expect(seen).toEqual([''])
    expect(card.translation).toBe('First, second, third.')
    expect(card.translationSource).toBe('edge')
    expect(card.notice).toBeNull()
  })

  it('leaves the sentence line empty when the phrase is unknown and no key is configured', async () => {
    const glossary = createGlossaryTranslation()
    const card = await explainText('甲乙丙', {
      pronunciation: pronunciationFor('甲乙丙'),
      glossary,
      translation: glossary,
    })
    expect(card.translation).toBeNull()
    expect(card.notice).toBeNull()
  })

  it('truncates long captures and says so', async () => {
    const glossary = createGlossaryTranslation()
    const text = '香'.repeat(MAX_CAPTURE_LENGTH + 20)
    const card = await explainText(text, {
      pronunciation: {
        async pronounce(value) {
          return { jyutping: '', characters: [], words: [{ text: value, start: 0, end: value.length, jyutping: '' }] }
        },
      },
      glossary,
      translation: glossary,
    })
    expect(card.text).toHaveLength(MAX_CAPTURE_LENGTH)
    expect(card.notice).toContain(NOTICE_TRUNCATED)
  })
})
