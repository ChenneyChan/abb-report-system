import { ConfigDatabaseDef, ConfigDef } from '../../../types'
import { getLogger } from '@renderer/utils/logger'
const ipcRenderer = require('electron').ipcRenderer

const logger = getLogger('config')

export let configuration = {} as ConfigDef

const defaultDatabaseConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'testing_reports',
  port: 3306
} as ConfigDatabaseDef

export function initConfig() {
  configuration = ipcRenderer.sendSync('m-event-load-config') as ConfigDef
  logger.info('================读取配置=================')
  logger.info(JSON.stringify(configuration))
  if (configuration.database == null) {
    configuration.database = defaultDatabaseConfig
  }
  configuration.database.host = configuration.database.host ? configuration.database.host : defaultDatabaseConfig.host
  configuration.database.port = configuration.database.port ? configuration.database.port : defaultDatabaseConfig.port
  configuration.database.user = configuration.database.user ? configuration.database.user : defaultDatabaseConfig.user
  configuration.database.password = configuration.database.password
    ? configuration.database.password
    : defaultDatabaseConfig.password
  configuration.database.database = configuration.database.database
    ? configuration.database.database
    : defaultDatabaseConfig.database
  configuration.workflowCountPerPage = 10
}

export function writeConfig() {
  logger.info('================写入配置=================')
  logger.info(JSON.stringify(configuration))
  ipcRenderer.send('m-event-write-config', configuration)
}
