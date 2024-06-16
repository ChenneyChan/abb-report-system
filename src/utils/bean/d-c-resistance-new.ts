// 直流电阻数据
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const dcResistanceTableName = 'dcresistanceinfo'

/**
 * 数据结构定义
 */
export class DCResistanceNewDef {
  workflow_id: string
  Winding: string
  Tapping: string
  AB: number
  BC: number
  CA: number
  Temperature: number
  MaxError: number
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const DCResistanceNewFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'Winding', routine_desc: '绕组', hv_spc_desc: '绕组', dlv_desc: '绕组', key: true },
  { name: 'Tapping', routine_desc: '分接', hv_spc_desc: '分接', dlv_desc: '分接', key: true },
  { name: 'AB', routine_desc: 'AB电阻', hv_spc_desc: 'AB电阻', dlv_desc: 'AB电阻' },
  { name: 'BC', routine_desc: 'BC电阻', hv_spc_desc: 'BC电阻', dlv_desc: 'BC电阻' },
  { name: 'CA', routine_desc: 'CA电阻', hv_spc_desc: 'CA电阻', dlv_desc: 'CA电阻' },
  { name: 'MaxError', routine_desc: '最大不平衡差', hv_spc_desc: '最大不平衡差', dlv_desc: '最大不平衡差' },
  { name: 'Temperature', routine_desc: '温度', hv_spc_desc: '温度', dlv_desc: '温度' },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class DCResistanceNew {
  static dbOp = new CommonBeanDbOp<DCResistanceNewDef>(dcResistanceTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = DCResistanceNewFieldsDef.map((item) => {
      return item.name
    })
    console.log(DCResistanceNewFieldsDef.length)
    console.log(names.length)

    names.forEach((name, index) => {
      for (let j = index + 1; j < names.length; j++) {
        if (name === names[j]) {
          console.error(`duplicate name ${name} i ${index} j ${j}`)
        }
      }
    })
  }

  toString() {
    console.log(this)
  }

  static insertDb(bean: DCResistanceNewDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, DCResistanceNewFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: DCResistanceNewDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, DCResistanceNewFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<DCResistanceNewDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
