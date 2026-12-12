import { JYUTPING_FAILED } from '@shared/messages'
import { ProviderError } from '@services/errors'
import { normalizePairs } from './normalizePairs'

/**
 * Optional Jyutping HTTP API.
 * Contract: POST JSON `{ "text": "..." }` and return
 * `{ "characters": [{ "char": "請", "jyutping": "cing2" }] }`.
 * Authorization: Bearer token when JYUTPING_API_KEY is set.
 * The caller drops the result when it does not line up with the source text.
 */
export async function fetchJyutpingPairs(
  text: string,
  url: string,
  apiKey: string | null,
  fetchImpl: typeof fetch = fetch,
): Promise<Array<[string, string | null]>> {
  let response: Response
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`
    response = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    throw new ProviderError(JYUTPING_FAILED)
  }

  if (!response.ok) throw new ProviderError(JYUTPING_FAILED)
  const pairs = normalizePairs(await response.json())
  if (pairs.length === 0) throw new ProviderError(JYUTPING_FAILED)
  return pairs
}
