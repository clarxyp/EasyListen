import type { LessonCard } from './types'

/** Plain-text copy of the card. Used by the Copy button. */
export function formatCard(card: Pick<LessonCard, 'text' | 'jyutping' | 'translation' | 'words'>): string {
  const lines = [card.text.trim(), card.jyutping.trim()]
  if (card.translation) lines.push(card.translation.trim())
  if (card.words.length > 0) {
    lines.push('', 'Words')
    for (const word of card.words) {
      const parts = [word.text]
      if (word.jyutping) parts.push(word.jyutping)
      if (word.gloss) parts.push(word.gloss)
      lines.push(parts.join('\t'))
    }
  }
  return lines.filter((line, index) => line.length > 0 || index > 0).join('\n')
}
