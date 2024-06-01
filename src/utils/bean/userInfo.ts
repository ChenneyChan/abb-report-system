import { BeanFieldDef } from '@renderer/types/bean'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'
import { OkPacket } from 'mysql'

/**
 * 数据结构定义
 */
export class UserInfo {
  id: number
  name: string
  role: string
  lastLoginTime: string
  password: string
  alias: string
}

/**
 * 数据库字段映射
 */
export const UserInfoFieldDef = [
  { name: 'id', key: true },
  { name: 'name' },
  { name: 'role' },
  { name: 'lastLoginTime' },
  { name: 'password' },
  { name: 'alias' }
] as BeanFieldDef[]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class UserInfoInstance extends UserInfo {
  static tableName = 'userInfoTable'
  constructor(userInfo?: UserInfo) {
    super()
    if (userInfo != null) {
      this.id = userInfo.id
      this.name = userInfo.name
      this.password = userInfo.password
      this.role = userInfo.role
      this.lastLoginTime = userInfo.lastLoginTime
      this.alias = userInfo.alias
    }
  }

  async insertDB(): Promise<OkPacket> {
    const beanDBOp = new CommonBeanDbOp<UserInfo>(UserInfoInstance.tableName)
    try {
      const records = await beanDBOp.query('name', this.name)
      if (records.length > 0) {
        console.error(`username ${this.name} already exist`)
        return null
      }
      return beanDBOp.insert(this, UserInfoFieldDef)
    } catch (e) {
      return null
    }
  }

  /**
   * 按道理要限制一下，外面不能修改key；如果修改name，还要判断是否已经存在了
   */
  updateDb(): Promise<OkPacket> {
    const beanDBOp = new CommonBeanDbOp<UserInfo>(UserInfoInstance.tableName)
    return beanDBOp.update(this, UserInfoFieldDef)
  }

  static getById(id: number): Promise<UserInfo[]> {
    const beanDBOp = new CommonBeanDbOp<UserInfo>(UserInfoInstance.tableName)
    return beanDBOp.query('id', id)
  }

  static getByName(name: string): Promise<UserInfo[]> {
    const beanDBOp = new CommonBeanDbOp<UserInfo>(UserInfoInstance.tableName)
    return beanDBOp.query('name', name)
  }

  static getAll(start: number, limit: number): Promise<UserInfo[]> {
    const beanDBOp = new CommonBeanDbOp<UserInfo>(UserInfoInstance.tableName)
    return beanDBOp.getAll(start, limit)
  }
}
