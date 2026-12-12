/**
 * Seams for later versions. Nothing in the running app implements these.
 * See ROADMAP.md before adding behavior here.
 */

export interface TimedCharacter {
  index: number
  startMs: number
  endMs: number
}

export interface KaraokeTrack {
  characters: TimedCharacter[]
}

export interface VocabularyEntry {
  id: string
  text: string
  jyutping: string
  gloss: string
  sourceSentence: string
  savedAt: string
}

export interface VocabularyRepository {
  save(entry: VocabularyEntry): Promise<void>
  list(): Promise<VocabularyEntry[]>
}

export interface Flashcard {
  front: string
  back: string
}

export interface FlashcardGenerator {
  fromVocabulary(entries: VocabularyEntry[]): Flashcard[]
}

export interface OcrService {
  recognize(image: Uint8Array): Promise<string>
}

export type DocumentSourceId = 'selection' | 'pdf' | 'whatsapp' | 'browser'

export interface DocumentTextSource {
  id: DocumentSourceId
  read(): Promise<string>
}
