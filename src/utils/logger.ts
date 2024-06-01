import { Logger } from 'log4js'

const log4js = require('log4js')

const initLog4js = () => {
  log4js.configure({
    appenders: {
      fileout: { type: 'file', filename: 'log.log' },
      datefileout: {
        type: 'dateFile',
        filename: 'log.log',
        pattern: '.yyyy-MM-dd-hh-mm-ss-SSS'
      },
      consoleout: { type: 'console' }
    },
    categories: {
      default: { appenders: ['fileout', 'consoleout'], level: 'debug' },
      anything: { appenders: ['consoleout'], level: 'debug' }
    }
  })
}

export function getLogger(tag: string): Logger {
  initLog4js()

  return log4js.getLogger(tag)
}
