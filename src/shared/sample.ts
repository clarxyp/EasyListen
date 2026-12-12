/**
 * Product example from the MVP brief. The acceptance test expects this card offline,
 * with no network and no API key.
 *
 * The brief wrote `cing2` for 請. to-jyutping 3.1.1 (CanCLID) ranks `ceng2` first and `cing2` second.
 * This prototype shows the dictionary's first reading instead of overriding it.
 */
export const SAMPLE_TEXT = '請提供個人履歷表'

export const SAMPLE_TRANSLATION = 'Please provide your resume.'

export const SAMPLE_JYUTPING = 'ceng2 tai4 gung1 go3 jan4 lei5 lik6 biu2'

export const SAMPLE_WORDS = [
  { text: '請提供', gloss: 'to provide' },
  { text: '個人', gloss: 'personal' },
  { text: '履歷表', gloss: 'resume' },
] as const
