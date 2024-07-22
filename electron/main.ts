import { app, BrowserWindow, ipcMain } from 'electron'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

createRequire(import.meta.url)
import remote from "@electron/remote/main"
import dataToXlsx from './services/xlsx'
import { loadConfig, writeConfig } from './config-manager'
import { IpcMainEvent } from 'electron/main'
import { exportCommonTempRise, exportCommonTempRiseResistance, exportFatalRecords, printSound, printWorkflow } from './services/printer'
import { ConfigDef, FaltalRecord, ReportEventData, ReportEventResult, SoundReport } from '../types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

remote.initialize()

function initIpc() {
  ipcMain.on('m-event', (e, data) => {
    console.log('Process m-event', data)
    if (data === 'min') {
      if (!win.isMinimized()) {
        win.minimize()
      }
    } else if (data === 'max') {
      if (!win.isMaximized()) {
        win.maximize()
      } else {
        win.unmaximize()
      }
    } else if (data === 'close') {
      win.close()
    }
  })

  ipcMain.on('m-event-report', (e, data: ReportEventData) => {
    console.log(data)
    console.log('before dataToXlsx')
    const success = dataToXlsx(data.template, data.values, data.outfile)
    e.returnValue = { success } as ReportEventResult
  })

  ipcMain.on('m-event-load-config', (e) => {
    console.log('m-event-load-config')
    e.returnValue = loadConfig()
  })

  ipcMain.on('m-event-write-config', (e, config: ConfigDef) => {
    console.log('m-event-write-config')
    writeConfig(config)
  })

  ipcMain.on('m-event-print-workflow', async (e: IpcMainEvent, data: string) => {
    console.log('m-event-print-workflow, data = ')
    printWorkflow(data, (err: any, success?: boolean) => {
      if (err) {
        e.reply('m-event-print-workflow-reply', false)
      } else {
        e.reply('m-event-print-workflow-reply', success)
      }
    })
  })

  ipcMain.on('m-event-export-fatals', (e, data: ReportEventData) => {
    const values = data.values as FaltalRecord[]
    console.log('m-event-export-fatals', values.length, data.outfile)
    const success = exportFatalRecords(values, data.outfile)
    e.returnValue = { success } as ReportEventResult
  })

  ipcMain.on('m-event-print-sound', async (e: IpcMainEvent, data: string) => {
    console.log('m-event-print-sound')
    printSound(data, (error, success) => {
      if (error) {
        e.reply('m-event-print-sound-reply', false)
      } else {
        e.reply('m-event-print-sound-reply', success)
      }
    })
  })

  ipcMain.on('m-event-comm-temp-rise', async (e: IpcMainEvent, data: string) => {
    console.log('m-event-comm-temp-rise')
    exportCommonTempRise(data, (error, success) => {
      if (error) {
        e.reply('m-event-comm-temp-rise-reply', false)
      } else {
        e.reply('m-event-comm-temp-rise-reply', success)
      }
    })
  })

  ipcMain.on('m-event-comm-temp-rise-resistance', async (e: IpcMainEvent, data: string) => {
    console.log('m-event-comm-temp-rise')
    exportCommonTempRiseResistance(data, (error, success) => {
      if (error) {
        e.reply('m-event-comm-temp-rise-resistance-reply', false)
      } else {
        e.reply('m-event-comm-temp-rise-resistance-reply', success)
      }
    })
  })
}

function createWindow() {
  win = new BrowserWindow({
    height: 800,
    useContentSize: true,
    width: 1700,
    minWidth: 800,
    minHeight: 600,
    show: true,
    frame: true,
    titleBarStyle: 'hidden',
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: false,
      nodeIntegration: true,
      webSecurity: false,
      // If env is development, u can use devtools
      devTools: true,
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
  remote.enable(win.webContents)
  initIpc()

  // open dev tools
  if (process.env.NODE_ENV === 'development') {
    win.webContents.openDevTools({
      mode: 'right',
      activate: true
    })
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)