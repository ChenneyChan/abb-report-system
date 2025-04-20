import { getConnectionAsync } from './index'
import { MysqlError, OkPacket, PoolConnection } from 'mysql'
import { BeanFieldDef } from '@renderer/types/bean'
import { genSqlFieldMaskIgnoreKey, valueOfKey } from '@renderer/utils'
import { getLogger } from '@renderer/utils/logger'

const logger = getLogger('bean-db-op')

class CommonBeanDbOp<T> {
  tableName: string
  constructor(table: string) {
    this.tableName = table
  }

  /**
   * query db records
   * @param conditionKey custom condition like 'name = cheney and age = 10', or key field name
   * @param keyValue if condition is key field name, this is non null as key field value, or this is null
   */
  public query(conditionKey: string, keyValue?: number | string): Promise<T[]> {
    let thiz = this
    return new Promise((resolve, reject) => {
      getConnectionAsync()
        .then((connection: PoolConnection) => {
          let condition = ''
          if (keyValue == null) {
            condition = conditionKey
          } else {
            if (typeof keyValue === 'string') {
              condition = `binary ${conditionKey} = '${keyValue}'`
            } else if (typeof keyValue === 'number') {
              condition = `${conditionKey} = ${keyValue}`
            } else {
              logger.error(`${thiz.tableName}, invalid type of condition`)
            }
          }

          logger.log(`${thiz.tableName} QueryKey ${condition}`)
          connection.query(`SELECT * FROM ${thiz.tableName} WHERE ${condition}`, function (error, results: T[]) {
            connection.release()
            if (error) {
              reject(error)
              return
            }
            logger.info(`${thiz.tableName} result size ${results.length}`)
            resolve(results)
          })
        })
        .catch((err) => logger.error(`${thiz.tableName}, fail to connect to db`, err))
    })
  }

  /**
  * query db records
  * @param conditionKey custom condition like 'name = cheney and age = 10', or key field name
  * @param keyValue if condition is key field name, this is non null as key field value, or this is null
  */
  public static queryBySql<T>(sql: string): Promise<T[]> {
    let thiz = this
    return new Promise((resolve, reject) => {
      getConnectionAsync()
        .then((connection: PoolConnection) => {
          logger.log(`SQL ${sql}`)
          connection.query(sql, function (error, results: T[]) {
            connection.release()
            if (error) {
              reject(error)
              return
            }
            logger.info(`result size ${results.length}`)
            resolve(results)
          })
        })
        .catch((err) => logger.error(`fail to connect to db`, err))
    })
  }

  /**
* query db records
* @param conditionKey custom condition like 'name = cheney and age = 10', or key field name
* @param keyValue if condition is key field name, this is non null as key field value, or this is null
*/
  public count(condition?: string): Promise<number> {
    let thiz = this
    return new Promise((resolve, reject) => {
      getConnectionAsync()
        .then((connection: PoolConnection) => {
          logger.log(`count ${condition}`)
          connection.query(`SELECT COUNT(*) AS COUNT FROM ${this.tableName} ${condition}`, function (error, results: { COUNT: number }[]) {
            connection.release()
            if (error) {
              reject(error)
              return
            }
            logger.info(`result size ${results.length}`)
            resolve(results[0].COUNT)
          })
        })
        .catch((err) => logger.error(`fail to connect to db`, err))
    })
  }

  public getAll(start: number | null, limit: number | null): Promise<T[]> {
    let thiz = this
    return new Promise((resolve, reject) => {
      getConnectionAsync()
        .then((connection: PoolConnection) => {
          let sql = `SELECT * FROM ${this.tableName} `
          if (start && limit) {
            sql += ` limit ${start}, ${limit}`
          }

          connection.query(sql, function (error, results: T[]) {
            connection.release()
            if (error) {
              reject(error)
              return
            }
            logger.info(`${thiz.tableName} result size ${results.length}`)
            resolve(results)
          })
        })
        .catch((err) => logger.error(`${thiz.tableName}, fail to connect to db`, err))
    })
  }

  private updateInsert(beanItem, beanFieldDef: BeanFieldDef[], isNew: boolean): Promise<OkPacket> {
    let thiz = this
    return new Promise((resolve, reject) => {
      const keyDefs = beanFieldDef.filter((i) => i.key)
      if (keyDefs.length < 1) {
        logger.info(`key size error for table ${thiz.tableName}, keySize = ${keyDefs.length}`)
        reject(new Error(`invalid key size ${keyDefs.length}`))
        return
      }
      //   const keyDef = keyDefs[0]
      const beanDef = beanFieldDef
      const [fields, masks] = genSqlFieldMaskIgnoreKey(beanDef)

      let sqlOption = ''
      const sqlFieldValues = []
      if (isNew) {
        sqlOption = `INSERT INTO ${thiz.tableName} (${fields}) VALUES(${masks})`

        for (let index = 0; index < beanDef.length; index++) {
          //   if (!beanDef[index].key) {
          sqlFieldValues.push(valueOfKey(beanItem, beanDef[index].name))
          //   }
        }
      } else {
        sqlOption = `UPDATE ${thiz.tableName} SET `

        let keyDefs = []
        let first = true
        for (let index = 0; index < beanDef.length; index++) {
          if (beanDef[index].key) {
            keyDefs.push(beanDef[index])
            continue
          }
          if (first) {
            first = false
          } else {
            sqlOption += ', '
          }
          sqlOption += `${beanDef[index].name} = ?`
          sqlFieldValues.push(valueOfKey(beanItem, beanDef[index].name))
        }

        sqlOption += ` WHERE ${keyDefs[0].name} = ?`
        sqlFieldValues.push(valueOfKey(beanItem, keyDefs[0].name))
        for (let i = 1; i < keyDefs.length; i++) {
          sqlOption += ` AND ${keyDefs[i].name} = ?`
          sqlFieldValues.push(valueOfKey(beanItem, keyDefs[i].name))
        }
      }
      logger.info(`sql = ${sqlOption}`)
      logger.info(`fields = ${sqlFieldValues.join(';')}`)

      getConnectionAsync()
        .then((connection: PoolConnection) => {
          connection.query(sqlOption, sqlFieldValues, function (err, result: OkPacket) {
            connection.release()
            if (err) {
              reject(err)
              return
            }
            resolve(result)
          })
        })
        .catch((e) => {
          logger.error('fail to connect to db', e)
        })
    })
  }

  /**
   * remove by conditionKey
   * @param conditionKey custom conditionKey like 'name = cheney and age = 10', or key field name
   * @param keyValue if conditionKey is key field name, this is non null as key field value, or this is null
   */
  public remove(conditionKey: string, keyValue?: number | string): Promise<OkPacket> {
    return new Promise((resolve, reject) => {
      getConnectionAsync()
        .then((connection: PoolConnection) => {
          connection.query(
            `DELETE FROM ${this.tableName} WHERE ${keyValue == null ? conditionKey : '' + conditionKey + ' = ' + keyValue
            }`,
            (error: MysqlError | null, result: OkPacket) => {
              connection.release()
              if (error) {
                reject(error)
                return
              }
              resolve(result)
            }
          )
        })
        .catch((e) => logger.error('fail to connect to db', e))
    })
  }

  /**
   * update specified value
   * @param beanItem
   * @param beanFieldDef
   */
  public update(beanItem, beanFieldDef: BeanFieldDef[]): Promise<OkPacket> {
    const beanFieldDefFiltered = beanFieldDef.filter((v) => v.db_ignore == null || !v.db_ignore)
    return this.updateInsert(beanItem, beanFieldDefFiltered, false)
  }

  /**
   * insert with specified value
   * @param beanItem
   * @param beanFieldDef
   */
  public insert(beanItem, beanFieldDef: BeanFieldDef[]): Promise<OkPacket> {
    const beanFieldDefFiltered = beanFieldDef.filter((v) => v.db_ignore == null || !v.db_ignore)
    return this.updateInsert(beanItem, beanFieldDefFiltered, true)
  }

  public async withTransaction<R>(callback: (transaction: PoolConnection) => Promise<R>): Promise<R> {
    const connection = await getConnectionAsync();
    try {
      await new Promise((resolve, reject) => {
        connection.beginTransaction(err => err ? reject(err) : resolve(null));
      });
      
      const result = await callback(connection);
      
      await new Promise((resolve, reject) => {
        connection.commit(err => err ? reject(err) : resolve(null));
      });
      
      return result;
    } catch (error) {
      await new Promise((resolve) => {
        connection.rollback(() => resolve(null));
      });
      throw error;
    } finally {
      connection.release();
    }
  }
}

export default CommonBeanDbOp
