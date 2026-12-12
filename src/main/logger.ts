/** Logs status only. Captured sentences and API keys are never written here. */
export function log(message: string): void {
  console.log(`[EasyListen] ${message}`)
}
