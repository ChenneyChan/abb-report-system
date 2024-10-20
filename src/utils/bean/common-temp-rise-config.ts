// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'commonTempRiseConfigRecord'

/**
 * 数据结构定义
 */
export class CommonTempRiseConfigDef {
  ID: string
  workflow_id: string
  testing_phase: string
  testing_status: string
  testing_index: number
  cooling_mode: string
  testing_mode: number  // 1、电流电压功率；2、电阻
  remark: string
  testing_user: string
  datetime: string
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：三绕组字段名称
export const CommonTempRiseConfigFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'ID', routine_desc: '温升试验编号', hv_spc_desc: '温升试验编号', dlv_desc: '温升试验编号', key: true },
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: false },
  { name: 'testing_phase', routine_desc: '试验阶段', hv_spc_desc: '试验阶段', dlv_desc: '试验阶段', key: false },
  { name: 'testing_status', routine_desc: '试验状态', hv_spc_desc: '试验状态', dlv_desc: '试验状态', key: false },
  { name: 'testing_index', routine_desc: '试验次数', hv_spc_desc: '试验次数', dlv_desc: '试验次数', key: false },
  { name: 'cooling_mode', routine_desc: '冷却方式', hv_spc_desc: '冷却方式', dlv_desc: '冷却方式', key: false },
  { name: 'testing_index', routine_desc: '试验类型', hv_spc_desc: '试验类型', dlv_desc: '试验类型', key: false },
  { name: 'testing_user', routine_desc: '试验人员', hv_spc_desc: '试验人员', dlv_desc: '试验人员', key: false },
  { name: 'datetime', routine_desc: '试验时间', hv_spc_desc: '试验时间', dlv_desc: '试验时间', key: false },
  { name: 'remark', routine_desc: '备注', hv_spc_desc: '备注', dlv_desc: '备注', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class CommonTempRiseConfig {
  static dbOp = new CommonBeanDbOp<CommonTempRiseConfigDef>(tableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = CommonTempRiseConfigFieldsDef.map((item) => {
      return item.name
    })
    console.log(CommonTempRiseConfigFieldsDef.length)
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

  static insertDb(bean: CommonTempRiseConfigDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, CommonTempRiseConfigFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: CommonTempRiseConfigDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, CommonTempRiseConfigFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<CommonTempRiseConfigDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }

  static getByKey(workflow_id: string, testing_phase: string, testing_status: string, testing_index: number, cooling_mode: string, testing_mode): Promise<CommonTempRiseConfigDef[]> {
    return this.dbOp.query(`workflow_id = "${workflow_id}" AND testing_phase = "${testing_phase}" AND testing_status = "${testing_status}" ` +
      `AND testing_index = ${testing_index} AND cooling_mode = "${cooling_mode}" AND testing_mode = ${testing_mode}`)
  }

  static getTestingIndexsByWorkflowId(id: string): Promise<TempRiseTestingIndex[]> {
    const sql = `select DISTINCT testing_index from ${tableName} where workflow_id = "${id}" ORDER BY testing_index ASC;`
    return CommonBeanDbOp.queryBySql(sql)
  }
}

export class TempRiseTestingIndex {
  testing_index: number
}