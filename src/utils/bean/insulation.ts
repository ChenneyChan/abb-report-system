// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const insulationTableName = 'insulationRecord'

/**
 * 数据结构定义
 */
export class InsulationDef {
  workflow_id: string
  jywd: number //  绝缘试验时环境温度
  jysd: string //  绝缘试验时环境湿度
  jysydy: string //  绝缘试验电压
  jyhl: string //  高压_低压1、低压2及地绝缘电阻
  jylh: string //  低压1_高压、低压2及地绝缘电阻
  jylh2: string //  低压2_高压、低压1及地绝缘电阻
  jytx: string //  铁芯_地绝缘电阻
  jyxq: string //  绕组对地绝缘电阻
  jyjl1: string //  高压_低压1、低压2及地试验结论
  jyjl2: string //  低压1_高压、低压2及地试验结论
  jyjl3: string //  低压2_高压、低压1及地试验结论
  jyjl4: string //  铁芯_地试验结论
  jyjl5: string //  绕组对地试验结论
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：三绕组字段名称
export const InsulationFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'jywd',
    routine_desc: '环境温度(℃）',
    hv_spc_desc: '环境温度(℃）',
    dlv_desc: '环境温度(℃）'
  },
  {
    name: 'jysd',
    routine_desc: '环境湿度(%)',
    hv_spc_desc: '环境湿度(%)',
    dlv_desc: '环境湿度(%)'
  },
  { name: 'jysydy', routine_desc: '试验电压(kV）', hv_spc_desc: '试验电压(kV）', dlv_desc: '试验电压(kV）' },
  {
    name: 'jyhl',
    routine_desc: '高压_低压及地绝缘电阻(MΩ)',
    hv_spc_desc: '高压_低压及地绝缘电阻(MΩ)',
    dlv_desc: '高压_低压1、低压2及地绝缘电阻(MΩ)'
  },
  {
    name: 'jylh',
    routine_desc: '低压_高压及地绝缘电阻(MΩ)',
    hv_spc_desc: '低压_高压及地绝缘电阻(MΩ)',
    dlv_desc: '低压1_高压、低压2及地绝缘电阻(MΩ)'
  },
  {
    name: 'jylh2',
    routine_desc: '高压_低压绝缘电阻(MΩ)',
    hv_spc_desc: '高压_低压绝缘电阻(MΩ)',
    dlv_desc: '低压2_高压、低压1及地绝缘电阻(MΩ)'
  },
  { name: 'jytx', routine_desc: '铁芯_地绝缘电阻(MΩ)', hv_spc_desc: '铁芯_地绝缘电阻(MΩ)', dlv_desc: '铁芯_地绝缘电阻(MΩ)' },
  { name: 'jyxq', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '绕组对地绝缘电阻(MΩ)' },
  {
    name: 'jyjl1',
    routine_desc: '高压_低压及地试验结论',
    hv_spc_desc: '高压_低压及地试验结论',
    dlv_desc: '高压_低压1、低压2及地试验结论'
  },
  {
    name: 'jyjl2',
    routine_desc: '低压_高压及地试验结论',
    hv_spc_desc: '低压_高压及地试验结论',
    dlv_desc: '低压1_高压、低压2及地试验结论'
  },
  {
    name: 'jyjl3',
    routine_desc: '高压_低压试验结论',
    hv_spc_desc: '高压_低压试验结论',
    dlv_desc: '低压2_高压、低压1及地试验结论'
  },
  { name: 'jyjl4', routine_desc: '铁芯_地试验结论', hv_spc_desc: '铁芯_地试验结论', dlv_desc: '铁芯_地试验结论' },
  { name: 'jyjl5', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '绕组对地试验结论' }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class Insulation {
  static dbOp = new CommonBeanDbOp<InsulationDef>(insulationTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = InsulationFieldsDef.map((item) => {
      return item.name
    })
    console.log(InsulationFieldsDef.length)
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

  static insertDb(bean: InsulationDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, InsulationFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: InsulationDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, InsulationFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<InsulationDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
