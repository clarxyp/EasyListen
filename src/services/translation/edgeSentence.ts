import { ProviderError } from '@services/errors'

const ENDPOINT =
  'https://edge.microsoft.com/translate/translatetext?from=&to=en&isEnterpriseClient=false'

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'

/**
 * Full-sentence English from the Edge translate endpoint.
 * No key. The endpoint is unofficial and can change.
 * The sentence is sent to Microsoft. It is not logged.
 */
export async function translateSentence(text: string): Promise<string> {
  let response: Response
  try {
    response = await fetch(ENDPOINT, {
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
