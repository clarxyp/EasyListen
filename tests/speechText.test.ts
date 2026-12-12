import { describe, expect, it } from 'vitest'
import { speechParts } from '@shared/speechText'

describe('speechParts', () => {
  it('keeps a Chinese line in Cantonese', () => {
    expect(speechParts('請提供個人履歷表')).toEqual([{ lang: 'zh-HK', text: '請提供個人履歷表' }])
  })

  it('keeps an English line in English', () => {
    expect(speechParts('Please provide your resume.')).toEqual([
      { lang: 'en-US', text: 'Please provide your resume.' },
    ])
  })

  it('reads Chinese as Cantonese when the line also has English', () => {
    expect(speechParts('Please see 請提供個人履歷表 today')).toEqual([
      { lang: 'en-US', text: 'Please see ' },
      { lang: 'zh-HK', text: '請提供個人履歷表' },
      { lang: 'en-US', text: ' today' },
    ])
  })

  it('keeps a Chinese comma with the Cantonese words', () => {
    expect(speechParts('你好，世界')).toEqual([{ lang: 'zh-HK', text: '你好，世界' }])
  })
})
