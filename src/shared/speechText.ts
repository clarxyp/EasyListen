/**
 * A line with both English and Chinese has to be spoken in pieces.
 * One Cantonese request that also contains English is read entirely in English.
 */

export type SpeechLang = 'zh-HK' | 'en-US'

export interface SpeechPart {
  lang: SpeechLang
  text: string
}

const CJK = /[\u3000-\u303F\u3400-\u9FFF\uF900-\uFAFF\uFF00-\uFF60]/

/** Splits a line into Cantonese and English runs. Punctuation stays with the neighboring words. */
export function speechParts(text: string): SpeechPart[] {
  const rough: Array<{ cjk: boolean; text: string }> = []
  let buffer = ''
  let cjk: boolean | null = null

  const flush = () => {
    if (!buffer) return
    rough.push({ cjk: cjk === true, text: buffer })
    buffer = ''
  }

  for (const char of text) {
    const next = CJK.test(char)
    if (cjk !== null && next !== cjk) flush()
    cjk = next
    buffer += char
  }
  flush()

  const parts: SpeechPart[] = []
  let pending = ''
  const push = (lang: SpeechLang, value: string) => {
    const spoken = pending + value
    pending = ''
    const last = parts[parts.length - 1]
    if (last && last.lang === lang) last.text += spoken
    else parts.push({ lang, text: spoken })
  }

  for (const run of rough) {
    if (run.cjk) push('zh-HK', run.text)
    else if (/[A-Za-z]/.test(run.text)) push('en-US', run.text)
    else pending += run.text
  }

  if (pending) {
    if (parts.length > 0) parts[parts.length - 1].text += pending
    else parts.push({ lang: 'zh-HK', text: pending })
  }

  return parts.filter((part) => /[A-Za-z0-9\u3400-\u9FFF]/.test(part.text))
}
