import { describe, expect, it } from 'vitest'
import { CEDICT } from '@services/translation/cedict'
import { GLOSSARY, glossFor } from '@services/translation/glossary'
import { segmentText } from '@services/pronunciation/segmentText'

describe('segmentText', () => {
  it('keeps the sample sentence in the three words from the brief', () => {
    const spans = segmentText('請提供個人履歷表', GLOSSARY)
    expect(spans.map((span) => span.text)).toEqual(['請提供', '個人', '履歷表'])
    expect(spans.map((span) => [span.start, span.end])).toEqual([
      [0, 3],
      [3, 5],
      [5, 8],
    ])
  })

  it('prefers the longer glossary entry over a prefix', () => {
    expect(segmentText('請提供', GLOSSARY).map((span) => span.text)).toEqual(['請提供'])
  })

  it('does not swallow a later glossary word into an unknown run', () => {
    expect(segmentText('去香港', GLOSSARY).map((span) => span.text)).toEqual(['去', '香港'])
  })

  it('keeps an English chunk beside Chinese', () => {
    expect(segmentText('Hello 香港', GLOSSARY).map((span) => span.text)).toEqual(['Hello', '香港'])
  })

  it('drops a comma from the word list', () => {
    expect(segmentText('你好，香港', GLOSSARY).map((span) => span.text)).toEqual(['你好', '香港'])
  })

  it('splits words with the dictionary and keeps a teaching gloss ahead of it', () => {
    expect(segmentText('買蘋果', GLOSSARY, CEDICT).map((span) => span.text)).toEqual(['買', '蘋果'])
    expect(glossFor('蘋果')).toBe('apple')
    expect(glossFor('個人')).toBe('personal')
  })
})
