import { app } from 'electron'
import { config as loadDotenv } from 'dotenv'
import { join } from 'path'

/** Loads `.env` from the project root in development, or from resources in a packaged build. */
export function loadEnv(): void {
  const envFile = app.isPackaged ? join(process.resourcesPath, '.env') : join(process.cwd(), '.env')
  loadDotenv({ path: envFile })
}
