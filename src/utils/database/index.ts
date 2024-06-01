import { ConnectionConfig, Connection, Pool, MysqlError, PoolConnection } from 'mysql'

const mysql = require('mysql')
import { configuration } from '@renderer/utils/config'

export function createConnection(): Connection {
  const connectionConfig = {
    host: configuration.database ? configuration.database.host : 'localhost',
    user: configuration.database ? configuration.database.user : 'root',
    password: configuration.database ? configuration.database.password : 'root',
    database: configuration.database ? configuration.database.database : 'temp_test',
    port: configuration.database ? configuration.database.port : 3306,
    multipleStatements: true
  } as ConnectionConfig
  // console.log('connectionConfig', connectionConfig)
  return mysql.createConnection(connectionConfig)
}

let pool = null as Pool

export function reInitPool() {
  endPool()

  const connectionConfig = {
    host: configuration.database ? configuration.database.host : 'localhost',
    user: configuration.database ? configuration.database.user : 'root',
    password: configuration.database ? configuration.database.password : 'root',
    database: configuration.database ? configuration.database.database : 'temp_test',
    port: configuration.database ? configuration.database.port : 3306
  } as ConnectionConfig

  pool = mysql.createPool(connectionConfig)
}

export function endPool() {
  if (pool) {
    pool.end()
    pool = null
  }
}

export function getConnection(callback: (err: MysqlError, conn: PoolConnection) => void) {
  if (pool == null) {
    reInitPool()
  }
  pool.getConnection(callback)
}

export function getConnectionAsync(): Promise<PoolConnection> {
  return new Promise((resolve, reject) => {
    if (pool == null) {
      reInitPool()
    }
    pool.getConnection((err: MysqlError, connection: PoolConnection) => {
      if (err) {
        reject(err)
      } else {
        resolve(connection)
      }
    })
  })
}
