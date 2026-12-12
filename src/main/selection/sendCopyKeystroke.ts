import { execFile } from 'child_process'
import { promisify } from 'util'
import { CAPTURE_FAILED_MESSAGE } from '@shared/messages'
import { ProviderError } from '@services/errors'

const execFileAsync = promisify(execFile)

/**
 * Simulates Ctrl+C in the foreground app.
 * The script is constant. No user text is interpolated into it.
 * keybd_event is old, but it does not depend on a native addon. UI Automation is a later version.
 */
const SCRIPT = `
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class EasyListenInput {
  [DllImport("user32.dll")]
  public static extern void keybd_event(byte bVk, byte bScan, int dwFlags, int dwExtraInfo);
}
'@
[EasyListenInput]::keybd_event(17, 0, 0, 0)
Start-Sleep -Milliseconds 20
[EasyListenInput]::keybd_event(67, 0, 0, 0)
Start-Sleep -Milliseconds 20
[EasyListenInput]::keybd_event(67, 0, 2, 0)
[EasyListenInput]::keybd_event(17, 0, 2, 0)
`

export async function sendCopyKeystroke(): Promise<void> {
  if (process.platform !== 'win32') {
    throw new ProviderError('Highlight capture in this version supports Windows.', 'rejected')
  }

  const encoded = Buffer.from(SCRIPT, 'utf16le').toString('base64')
  try {
    await execFileAsync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
      { windowsHide: true, timeout: 8000 },
    )
  } catch {
    throw new ProviderError(CAPTURE_FAILED_MESSAGE)
  }
}
