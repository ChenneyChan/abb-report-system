import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '../database/commonBeanDbOp'

const partialDischargeTableName = 'partialDischargeRecord'
/**
 * 数据结构定义
 */
export class PartialDischargeDef {
  workflow_id: string
  jfdy18: number //  1.8倍额定电压
  t18: number //  时间
  pca18: number //  a相局放量
  pcb18: number //  b相局放量
  pcc18: number //  c相局放量
  jfdy13: number //  1.3倍额定电压
  t13: number //  时间
  pca13: number //  a相局放量
  pcb13: number //  b相局放量
  pcc13: number //  c相局放量
  jfbz: string //  局放标准值

  jfjl: boolean // 局放结论，本地使用，不传到数据库
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const PartialDischargeFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'jfdy18',
    routine_desc: '1.8UN(V)',
    hv_spc_desc: '1.8UN(V)',
    dlv_desc: '1.8UN(V)',
    is_standard: true,
    db_ignore: true
  },
  { name: 't18', routine_desc: '试验持续时间(s)', hv_spc_desc: '试验持续时间(s)', dlv_desc: '试验持续时间(s)', db_ignore: true },
  { name: 'pca18', routine_desc: 'A相局放值(pC)', hv_spc_desc: 'A相局放值(pC)', dlv_desc: 'A相局放值(pC)' },
  { name: 'pcb18', routine_desc: 'B相局放值(pC)', hv_spc_desc: 'B相局放值(pC)', dlv_desc: 'B相局放值(pC)' },
  { name: 'pcc18', routine_desc: 'C相局放值(pC)', hv_spc_desc: 'C相局放值(pC)', dlv_desc: 'C相局放值(pC)' },
  {
    name: 'jfdy13',
    routine_desc: '1.3UN(V)',
    hv_spc_desc: '1.3UN(V)',
    dlv_desc: '1.3UN(V)',
    is_standard: true,
    db_ignore: true
  },
  { name: 't13', routine_desc: '试验持续时间(s)', hv_spc_desc: '试验持续时间(s)', dlv_desc: '试验持续时间(s)', db_ignore: true },
  { name: 'pca13', routine_desc: 'A相局放值(pC)', hv_spc_desc: 'A相局放值(pC)', dlv_desc: 'A相局放值(pC)' },
  { name: 'pcb13', routine_desc: 'B相局放值(pC)', hv_spc_desc: 'B相局放值(pC)', dlv_desc: 'B相局放值(pC)' },
  { name: 'pcc13', routine_desc: 'C相局放值(pC)', hv_spc_desc: 'C相局放值(pC)', dlv_desc: 'C相局放值(pC)' },
  { name: 'jfbz', routine_desc: '局放标准值(pC)', hv_spc_desc: '局放标准值(pC)', dlv_desc: '局放标准值(pC)', is_standard: true, db_ignore: true }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class PartialDischarge {
  static dbOp = new CommonBeanDbOp<PartialDischargeDef>(partialDischargeTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = PartialDischargeFieldsDef.map((item) => {
      return item.name
    })
    console.log(PartialDischargeFieldsDef.length)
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

  static insertDb(bean: PartialDischargeDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, PartialDischargeFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: PartialDischargeDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, PartialDischargeFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<PartialDischargeDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
