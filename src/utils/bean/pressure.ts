// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const pressureTableName = 'pressureRecord'

/**
 * 数据结构定义
 */
export class PressureDef {
  workflow_id: string
  nyhl: string //  耐压试验高压_低压1、低压2及地
  nylh: string //  耐压试验低压1_高压、低压2及地
  nylh2: string //  耐压试验低压2_高压、低压1及地
  nysj: string //  外施耐压试验时间
  nyjl1: string //  高压_低压1、低压2及地试验结论
  nyjl2: string //  低压1_高压、低压2及地试验结论
  nyjl3: string //  低压2_高压、低压1及地试验结论
  nylh_combine: string // 组合
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：三绕组字段名称
export const PressureFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'nyhl',
    routine_desc: '耐压试验高压_低压及地(kV)',
    hv_spc_desc: '耐压试验高压_低压及地(kV)',
    dlv_desc: '耐压试验高压_低压1、低压2及地(kV)'
  },
  {
    name: 'nylh',
    routine_desc: '耐压试验低压_高压及地(kV)',
    hv_spc_desc: '耐压试验低压_高压及地(kV)',
    dlv_desc: '耐压试验低压1_高压、低压2及地(kV)'
  },
  { name: 'nylh2', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '耐压试验低压2_高压、低压1及地(kV)' },
  { name: 'nysj', routine_desc: '试验持续时间(s)', hv_spc_desc: '试验持续时间(s)', dlv_desc: '试验持续时间(s)' },
  {
    name: 'nyjl1',
    routine_desc: '高压_低压及地试验结论',
    hv_spc_desc: '高压_低压及地试验结论',
    dlv_desc: '高压_低压1、低压2及地试验结论',
    is_selector: true,
    select_options: [{ label: '合格', value: 'PASS' }, { label: '不合格', value: 'FAIL' }]
  },
  {
    name: 'nyjl2',
    routine_desc: '低压_高压及地试验结论',
    hv_spc_desc: '低压_高压及地试验结论',
    dlv_desc: '低压1_高压、低压2及地试验结论',
    is_selector: true,
    select_options: [{ label: '合格', value: 'PASS' }, { label: '不合格', value: 'FAIL' }]
  },
  {
    name: 'nyjl3',
    routine_desc: 'none',
    hv_spc_desc: 'none',
    dlv_desc: '低压2_高压、低压1及地试验结论',
    is_selector: true,
    select_options: [{ label: '合格', value: 'PASS' }, { label: '不合格', value: 'FAIL' }]
  }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class Pressure {
  static dbOp = new CommonBeanDbOp<PressureDef>(pressureTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = PressureFieldsDef.map((item) => {
      return item.name
    })
    console.log(PressureFieldsDef.length)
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

  static insertDb(bean: PressureDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, PressureFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: PressureDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, PressureFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<PressureDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
