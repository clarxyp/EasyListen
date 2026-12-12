import definitions from './cedictDefinitions.json'

/**
 * First English sense from CC-CEDICT.
 * The dictionary is licensed CC BY-SA 4.0.
 * https://www.mdbg.net/chinese/dictionary?page=cc-cedict
 */
export const CEDICT: Readonly<Record<string, string>> = definitions
