export type TtsProviderName = 'edge' | 'system'
export type JyutpingProviderName = 'local' | 'api'

export interface AppConfig {
  hotkey: string
  openAiApiKey: string | null
  openAiModel: string
  ttsProvider: TtsProviderName
  cantoneseVoice: string
  jyutpingProvider: JyutpingProviderName
  jyutpingApiUrl: string | null
  jyutpingApiKey: string | null
  preview: boolean
}

const DEFAULT_HOTKEY = 'CommandOrControl+Shift+L'
const DEFAULT_MODEL = 'gpt-4o-mini'
const DEFAULT_VOICE = 'zh-HK-HiuMaanNeural'

/** Reads process env into a typed config. Blank values are treated as unset. */
export function readConfig(env: NodeJS.ProcessEnv): AppConfig {
  const openAiApiKey = blankToNull(env.OPENAI_API_KEY)
  const jyutpingApiUrl = blankToNull(env.JYUTPING_API_URL)
  const jyutpingProvider: JyutpingProviderName =
    env.JYUTPING_PROVIDER === 'api' && jyutpingApiUrl ? 'api' : 'local'

  return {
    hotkey: blankToNull(env.EASYLISTEN_HOTKEY) ?? DEFAULT_HOTKEY,
    openAiApiKey,
    openAiModel: blankToNull(env.OPENAI_MODEL) ?? DEFAULT_MODEL,
    ttsProvider: env.TTS_PROVIDER === 'system' ? 'system' : 'edge',
    cantoneseVoice: blankToNull(env.TTS_VOICE_CANTONESE) ?? DEFAULT_VOICE,
    jyutpingProvider,
    jyutpingApiUrl,
    jyutpingApiKey: blankToNull(env.JYUTPING_API_KEY),
    preview: env.EASYLISTEN_PREVIEW === '1',
  }
}

export function wantsPreview(config: AppConfig, argv: readonly string[]): boolean {
  return config.preview || argv.includes('--preview')
}

function blankToNull(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}
