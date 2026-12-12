import type { TranslationRequest, TranslationResult, TranslationWord } from '@shared/types'
import type { TranslationService } from '@services/contracts'
import { ProviderError } from '@services/errors'
import { containsCjk } from '@services/pronunciation/segmentText'
import { parseTranslationContent } from './parseTranslation'

interface OpenAiOptions {
  apiKey: string
  model: string
  fetchImpl?: typeof fetch
}

/**
 * Sentence translation only. Word boundaries stay with the pronunciation service
 * so character offsets do not move when the model replies.
 * Throws ProviderError on any failure. The lesson pipeline decides the glossary fallback.
 */
export function createOpenAiTranslation(options: OpenAiOptions): TranslationService {
  const fetchImpl = options.fetchImpl ?? fetch

  return {
    latency: 'remote',
    async translate(request: TranslationRequest): Promise<TranslationResult> {
      if (!containsCjk(request.text)) {
        throw new ProviderError('OpenAI was asked to translate text with no Chinese.', 'rejected')
      }

      const content = await requestCompletion(fetchImpl, options.apiKey, options.model, request)
      const parsed = parseTranslationContent(content, request.words.length)
      const words: TranslationWord[] = request.words.map((word, index) => ({
        text: word.text,
        gloss: parsed.glosses ? (parsed.glosses[index] ?? null) : null,
      }))

      return {
        translation: parsed.translation,
        words,
        source: 'openai',
        notice: null,
      }
    },
  }
}

async function requestCompletion(
  fetchImpl: typeof fetch,
  apiKey: string,
  model: string,
  request: TranslationRequest,
): Promise<string> {
  let response: Response
  try {
    response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 400,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You translate written Chinese into natural English for a Cantonese learner. ' +
              'Return JSON: {"translation":"string","glosses":["string"]}. ' +
              `glosses must contain exactly ${request.words.length} short English meanings, in the same order as the given words. ` +
              'Do not invent readings. Do not add markdown.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              text: request.text,
              words: request.words.map((word) => word.text),
              languageMode: request.mode,
            }),
          },
        ],
      }),
    })
  } catch {
    throw new ProviderError('Could not reach OpenAI.')
  }

  if (!response.ok) {
    throw new ProviderError('Could not reach OpenAI.')
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = payload.choices?.[0]?.message?.content
  if (!content) throw new ProviderError('Could not reach OpenAI.')
  return content
}
