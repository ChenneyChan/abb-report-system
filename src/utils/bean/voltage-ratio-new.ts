// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'voltageRatioInfoRecord'

/**
 * 数据结构定义
 */
export class VoltageRatioNewDef {
  workflow_id: string
  TappingPosition: number
  TappingVoltage: number
  CalRatio: number
  ErrorAB?: number
  ErrorBC?: number
  ErrorCA?: number
  ConnectionGroup1?: string
  ConnectionGroup2?: string
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const VoltageRatioNewFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'TappingPosition', routine_desc: '分接', hv_spc_desc: '分接', dlv_desc: '分接', key: true },
  { name: 'TappingVoltage', routine_desc: '分接电压（v）', hv_spc_desc: '分接电压', dlv_desc: '分接电压', key: false },
  { name: 'CalRatio', routine_desc: '计算比值', hv_spc_desc: '计算比值', dlv_desc: '计算比值', key: false },
  { name: 'ErrorAB', routine_desc: 'AB（%）', hv_spc_desc: 'AB（%）', dlv_desc: 'AB（%）', key: false },
  { name: 'ErrorBC', routine_desc: 'BC（%）', hv_spc_desc: 'BC（%）', dlv_desc: 'BC（%）', key: false },
  { name: 'ErrorCA', routine_desc: 'CA（%）', hv_spc_desc: 'CA（%）', dlv_desc: 'CA（%）', key: false },
  { name: 'ConnectionGroup1', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: false },
  { name: 'ConnectionGroup2', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class VoltageRatioNew {
  static dbOp = new CommonBeanDbOp<VoltageRatioNewDef>(tableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = VoltageRatioNewFieldsDef.map((item) => {
      return item.name
    })
    console.log(VoltageRatioNewFieldsDef.length)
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

  static insertDb(bean: VoltageRatioNewDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, VoltageRatioNewFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: VoltageRatioNewDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, VoltageRatioNewFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<VoltageRatioNewDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }

  // static getByKey(workflow_id: string, testing_phase: string, testing_status: string, testing_index: number, cooling_mode: string, testing_mode): Promise<CommonTempRiseConfigDef[]> {
  //   return this.dbOp.query(`workflow_id = "${workflow_id}" AND testing_phase = "${testing_phase}" AND testing_status = "${testing_status}" ` +
  //     `AND testing_index = ${testing_index} AND cooling_mode = "${cooling_mode}" AND testing_mode = ${testing_mode}`)
  // }
}
