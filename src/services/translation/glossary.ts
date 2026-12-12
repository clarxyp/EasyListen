import { CEDICT } from './cedict'

/**
 * Short offline teaching glossary. Its glosses win over the dictionary.
 * Other words use the first CC-CEDICT sense. A word in neither list stays blank.
 * Traditional entries cover the sample sentence. A few simplified twins are included
 * so the same words still resolve when the source text is simplified.
 */
export const GLOSSARY: Readonly<Record<string, string>> = {
  請提供: 'to provide',
  请提供: 'to provide',
  提供: 'to provide',
  個人: 'personal',
  个人: 'personal',
  履歷表: 'resume',
  简历表: 'resume',
  履歷: 'resume',
  简历: 'resume',
  請: 'please',
  请: 'please',
  你好: 'hello',
  多謝: 'thank you',
  多谢: 'thank you',
  謝謝: 'thank you',
  谢谢: 'thank you',
  早晨: 'good morning',
  唔該: 'please / thank you',
  唔该: 'please / thank you',
  再見: 'goodbye',
  再见: 'goodbye',
  廣東話: 'Cantonese',
  广东话: 'Cantonese',
  香港: 'Hong Kong',
  學習: 'to learn',
  学习: 'to learn',
  中文: 'Chinese',
  英文: 'English',
  學生: 'student',
  学生: 'student',
  老師: 'teacher',
  老师: 'teacher',
  學校: 'school',
  学校: 'school',
  家長: 'parent',
  家长: 'parent',
  工作: 'work',
  文件: 'document',
  名字: 'name',
  電話: 'telephone',
  电话: 'telephone',
  地址: 'address',
  我: 'I',
  你: 'you',
  佢: 'he / she',
  會: 'will / can',
  会: 'will / can',
  講: 'to speak',
  讲: 'to speak',
  少少: 'a little',
  係: 'is',
  唔: 'not',
  有: 'have',
  冇: 'do not have',
  去: 'to go',
  食: 'to eat',
  飲: 'to drink',
  今日: 'today',
  今天: 'today',
  聽日: 'tomorrow',
  明天: 'tomorrow',
  尋日: 'yesterday',
  昨天: 'yesterday',
  而家: 'now',
  現在: 'now',
  现在: 'now',
  喺: 'at / in',
}

export const PHRASES: Readonly<Record<string, string>> = {
  請提供個人履歷表: 'Please provide your resume.',
  请提供个人简历表: 'Please provide your resume.',
  请提供个人简历: 'Please provide your resume.',
  你好: 'Hello.',
  多謝: 'Thank you.',
  多谢: 'Thank you.',
  早晨: 'Good morning.',
  我會講少少廣東話: 'I can speak a little Cantonese.',
}

export function glossFor(text: string): string | null {
  return GLOSSARY[text] ?? CEDICT[text] ?? null
}

export function phraseFor(text: string): string | null {
  const compact = text.replace(/\s+/g, '')
  return PHRASES[compact] ?? PHRASES[text.trim()] ?? null
}
