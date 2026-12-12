import { Menu, Tray, nativeImage } from 'electron'
import { renderTrayPng } from './renderTrayIcon'

export interface TrayActions {
  tooltip: string
  onListen: () => void
  onSample: () => void
  onQuit: () => void
  onDevTools?: () => void
}

export function createTray(actions: TrayActions): Tray {
  const icon = nativeImage.createFromBuffer(renderTrayPng(32))
  icon.addRepresentation({ scaleFactor: 1, buffer: renderTrayPng(16), width: 16, height: 16 })
  const tray = new Tray(icon)
  tray.setToolTip(actions.tooltip)

  const template: Electron.MenuItemConstructorOptions[] = [
    { label: 'Listen to selection', click: actions.onListen },
    { label: 'Try the sample sentence', click: actions.onSample },
  ]
  if (actions.onDevTools) {
    template.push({ type: 'separator' }, { label: 'Open DevTools', click: actions.onDevTools })
  }
  template.push({ type: 'separator' }, { label: 'Quit EasyListen', click: actions.onQuit })
  tray.setContextMenu(Menu.buildFromTemplate(template))
  tray.on('click', actions.onListen)
  return tray
}
