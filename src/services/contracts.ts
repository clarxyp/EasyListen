import type {
  Pronunciation,
  SpeechClip,
  SpeechRequest,
  TranslationRequest,
  TranslationResult,
} from '@shared/types'

/**
 * Three capabilities sit behind the popup.
 * The React window never imports these. Electron main calls them and sends a LessonCard over IPC.
 */

export interface PronunciationService {
  pronounce(text: string): Promise<Pronunciation>
}

export interface TranslationService {
  /** `local` is in-memory. `remote` may take a network round trip. */
  readonly latency: 'local' | 'remote'
  translate(request: TranslationRequest): Promise<TranslationResult>
}

export interface SpeechService {
  synthesize(request: SpeechRequest): Promise<SpeechClip>
}

export interface SentenceTranslator {
  /** English for the whole sentence. Used when the local phrase list has no entry. */
  translate(text: string): Promise<string>
}

export interface LessonServices {
  pronunciation: PronunciationService
  translation: TranslationService
  /** Always the offline glossary, used for the instant preview and as the OpenAI fallback. */
  glossary: TranslationService
  /** Full-sentence English when no phrase list entry and no OpenAI key. */
  sentence?: SentenceTranslator
}
