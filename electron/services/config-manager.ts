import { ConfigDef } from '../../types'

import fs from 'fs'

const USER_HOME = process.env.HOME || process.env.USERPROFILE

//读取配置文件，变量config的类型是Object类型
const configFile = USER_HOME + '\\system_config.json'

export const loadConfig = (): ConfigDef => {
  let configuration = {
    database: null,
    workflowCountPerPage: 10
  } as ConfigDef
  if (!fs.existsSync(configFile)) {
    return configuration
  }
  try {
    const rawData = fs.readFileSync(configFile, { encoding: 'utf-8' })
    configuration = JSON.parse(rawData)
    console.log('======================配置读取成功====================')
    console.log(JSON.stringify(configuration))
  } catch (e) {
    console.log(e)
  }
  return configuration
}

export function writeConfig(configuration: ConfigDef) {
  try {
    const jsonConfig = JSON.stringify(configuration)
    fs.writeFile(configFile, jsonConfig, (e) => {
      if (e) {
        console.log(e)
      } else {
        console.log('======================配置写入成功====================')
      }
    })
  } catch (e) {
    console.log('fail to write config: ' + e)
  }
}
