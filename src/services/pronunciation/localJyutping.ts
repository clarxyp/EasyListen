import { JYUTPING_FAILED } from '@shared/messages'
import { ProviderError } from '@services/errors'
import { normalizePairs } from './normalizePairs'

type JyutpingApi = {
  getJyutpingList?: (text: string) => unknown
}

let loading: Promise<JyutpingApi> | null = null

/**
 * On-device Jyutping via the `to-jyutping` dictionary.
 * The library is loaded once. Context-sensitive readings come from its list, not a per-character map.
 */
export async function localJyutpingPairs(text: string): Promise<Array<[string, string | null]>> {
  try {
    const api = await loadLibrary()
    if (!api.getJyutpingList) throw new Error('getJyutpingList missing')
    const pairs = normalizePairs(api.getJyutpingList(text))
    if (pairs.length === 0 && /[\u3400-\u9FFF]/.test(text)) {
      throw new Error('empty reading')
    }
    return pairs
  } catch (error) {
    if (error instanceof ProviderError) throw error
    throw new ProviderError(JYUTPING_FAILED)
  }
}

function loadLibrary(): Promise<JyutpingApi> {
  if (!loading) {
    loading = import('to-jyutping').then((mod) => resolveApi(mod))
  }
  return loading
}

function resolveApi(mod: unknown): JyutpingApi {
  if (mod && typeof mod === 'object') {
    const record = mod as JyutpingApi & { default?: JyutpingApi }
    if (typeof record.getJyutpingList === 'function') return record
    if (record.default && typeof record.default.getJyutpingList === 'function') return record.default
  }
  throw new ProviderError(JYUTPING_FAILED)
}
