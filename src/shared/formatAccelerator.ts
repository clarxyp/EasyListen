/** Turns an Electron accelerator into the label drawn on the empty state. */
export function formatAccelerator(accelerator: string, platform: string): string {
  const command = platform === 'darwin' ? 'Cmd' : 'Ctrl'
  return accelerator
    .replaceAll('CommandOrControl', command)
    .replaceAll('Command', 'Cmd')
    .replaceAll('Control', 'Ctrl')
    .split('+')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(' + ')
}
