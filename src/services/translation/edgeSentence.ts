import { ProviderError } from '@services/errors'
import { containsCjk } from '@services/pronunciation/segmentText'

const ENDPOINT = 'https://edge.microsoft.com/translate/translatetext'

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'

/**
 * Full-sentence English from the Edge translate endpoint.
 * No key. The endpoint is unofficial and can change.
 * The sentence is sent to Microsoft. It is not logged.
 *
 * An empty source language lets auto-detect treat some Chinese lines as another
 * language and echo the original characters. Chinese text names its source instead.
 */
export async function translateSentence(text: string): Promise<string> {
  const primary = containsCjk(text) ? 'zh-Hant' : ''
  const first = await requestTranslation(text, primary)
  if (!containsCjk(text) || !isUntranslatedChinese(text, first)) return first

  const second = await requestTranslation(text, 'zh-Hans')
  if (isUntranslatedChinese(text, second)) {
    throw new ProviderError('Could not translate the whole sentence.')
  }
  return second
}

/** True when the English line is still the Chinese source, or Chinese with no Latin letters. */
export function isUntranslatedChinese(source: string, result: string): boolean {
  const translated = result.trim()
  if (!translated || translated === source.trim()) return true
  return /[\u3400-\u9FFF]/.test(translated) && !/[A-Za-z]/.test(translated)
}

async function requestTranslation(text: string, from: string): Promise<string> {
  let response: Response
  try {
    response = await fetch(endpointFor(from), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
      },
      body: JSON.stringify([text]),
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new ProviderError('Could not translate the whole sentence.')
  }

  if (!response.ok) throw new ProviderError('Could not translate the whole sentence.')

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new ProviderError('Could not translate the whole sentence.')
  }

  return readEdgeTranslation(body)
}

function endpointFor(from: string): string {
  return `${ENDPOINT}?from=${encodeURIComponent(from)}&to=en&isEnterpriseClient=false`
}

export function readEdgeTranslation(body: unknown): string {
  if (!Array.isArray(body) || body.length === 0) {
    throw new ProviderError('Could not translate the whole sentence.')
  }
  const first = body[0] as { translations?: Array<{ text?: unknown }> }
  const text = first?.translations?.[0]?.text
  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new ProviderError('Could not translate the whole sentence.')
  }
  return text.trim()
}
