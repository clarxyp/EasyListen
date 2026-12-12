/// <reference types="vite/client" />

import type { EasyListenApi } from '@shared/bridge'

declare global {
  interface Window {
    easylisten?: EasyListenApi
  }
}

export {}
