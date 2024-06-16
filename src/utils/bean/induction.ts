// 感应实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const inductionTableName = 'inductionRecord'

/**
 * 数据结构定义
 */
export class InductionDef {
  workflow_id: string
  gydy: number // 感应试验施加电压
  gypl: number // 感应试验频率
  gysj: string // 感应试验时间
  gyjl: string // 感应试验结论及说明
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：三绕组字段名称
export const InductionFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'gydy', routine_desc: '感应试验施加电压', hv_spc_desc: '感应试验施加电压', dlv_desc: '感应试验施加电压' },
  { name: 'gypl', routine_desc: '感应试验频率', hv_spc_desc: '感应试验频率', dlv_desc: '感应试验频率' },
  { name: 'gysj', routine_desc: '感应试验时间', hv_spc_desc: '感应试验时间', dlv_desc: '感应试验时间' },
  {
    name: 'gyjl',
    routine_desc: '感应试验结论及说明',
    hv_spc_desc: '感应试验结论及说明',
    dlv_desc: '感应试验结论及说明'
  }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class Induction {
  static dbOp = new CommonBeanDbOp<InductionDef>(inductionTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = InductionFieldsDef.map((item) => {
      return item.name
    })
    console.log(InductionFieldsDef.length)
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

  static insertDb(bean: InductionDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, InductionFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: InductionDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, InductionFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<InductionDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
