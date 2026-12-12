import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

/**
 * Main and preload stay in Node. The renderer is a sandboxed React page.
 * to-jyutping is bundled. msedge-tts stays external: bundling it turns the
 * optional `ws` native modules into a crash, and the card then uses the Windows voice.
 */
export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: ['to-jyutping'] })],
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
        '@services': resolve('src/services'),
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
      },
    },
  },
  renderer: {
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
      },
    },
    plugins: [react()],
  },
})
