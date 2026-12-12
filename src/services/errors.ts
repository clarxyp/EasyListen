/**
 * Errors whose `message` is safe to show in the popup.
 * `rejected` means the request itself is invalid and a fallback should not run.
 * `unavailable` means the provider failed and a fallback may run.
 */
export class ProviderError extends Error {
  readonly code: 'rejected' | 'unavailable'

  constructor(message: string, code: 'rejected' | 'unavailable' = 'unavailable') {
    super(message)
    this.name = 'ProviderError'
    this.code = code
  }
}
