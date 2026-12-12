import { describe, expect, it } from 'vitest'
import { isUntranslatedChinese, readEdgeTranslation } from '@services/translation/edgeSentence'

describe('readEdgeTranslation', () => {
  it('reads the English sentence from the Edge payload', () => {
    const body = [
      {
        translations: [{ text: 'Supports HTTP and HTTPS proxies', to: 'en' }],
      },
    ]
    expect(readEdgeTranslation(body)).toBe('Supports HTTP and HTTPS proxies')
  })

  it('rejects a payload with no sentence', () => {
    expect(() => readEdgeTranslation([])).toThrow(/whole sentence/)
    expect(() => readEdgeTranslation([{ translations: [{ text: '  ' }] }])).toThrow(/whole sentence/)
  })
})

describe('isUntranslatedChinese', () => {
  const source = '支持 HTTP、HTTPS 代理'

  it('treats an echoed Chinese line as untranslated', () => {
    expect(isUntranslatedChinese(source, source)).toBe(true)
    expect(isUntranslatedChinese(source, ' 支持 HTTP、HTTPS 代理 ')).toBe(true)
  })

  it('treats Chinese with no Latin letters as untranslated', () => {
    expect(isUntranslatedChinese('你好', '你好世界')).toBe(true)
  })

  it('keeps an English sentence, including one that retains a Chinese name', () => {
    expect(isUntranslatedChinese(source, 'Supports HTTP and HTTPS proxies')).toBe(false)
    expect(isUntranslatedChinese('紅樓夢', 'The novel is called 紅樓夢.')).toBe(false)
  })
})
