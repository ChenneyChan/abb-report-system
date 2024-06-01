// 直流电阻数据
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const dcResistanceTableName = 'dcResistanceRecord'

/**
 * 数据结构定义
 */
export class DCResistanceDef {
  workflow_id: string
  lsnbr: string // 线电阻不平衡率（2%，固定值），标准值
  psnbr: string // 和相电阻不平衡率（4%，固定值），标准值
  rwd: string //  测电阻时环境温度
  rab1: string //  高压侧1分接ab线电阻
  rbc1: string //  高压侧1分接bc线电阻
  rca1: string //  高压侧1分接ca线电阻
  rab2: string //  高压侧2分接ab线电阻
  rbc2: string //  高压侧2分接bc线电阻
  rca2: string //  高压侧2分接ca线电阻
  rab3: string //  高压侧3分接ab线电阻
  rbc3: string //  高压侧3分接bc线电阻
  rca3: string //  高压侧3分接ca线电阻
  rab4: string //  高压侧4分接ab线电阻
  rbc4: string //  高压侧4分接bc线电阻
  rca4: string //  高压侧4分接ca线电阻
  rab5: string //  高压侧5分接ab线电阻
  rbc5: string //  高压侧5分接bc线电阻
  rca5: string //  高压侧5分接ca线电阻
  rab6: string //  高压侧6分接ab线电阻
  rbc6: string //  高压侧6分接bc线电阻
  rca6: string //  高压侧6分接ca线电阻
  rab7: string //  高压侧7分接ab线电阻
  rbc7: string //  高压侧7分接bc线电阻
  rca7: string //  高压侧7分接ca线电阻
  rab8: string //  高压侧8分接ab线电阻
  rbc8: string //  高压侧8分接bc线电阻
  rca8: string //  高压侧8分接ca线电阻
  rab9: string //  高压侧9分接ab线电阻
  rbc9: string //  高压侧9分接bc线电阻
  rca9: string //  高压侧9分接ca线电阻
  rao: string //  高压a相额定分接相电阻
  rbo: string //  高压b相额定分接相电阻
  rco: string //  高压c相额定分接相电阻
  rao2: string //  none
  rbo2: string //  none
  rco2: string //  none
  rab1_1: string //  none
  rbc1_1: string //  none
  rca1_1: string //  none
  rab2_1: string //  none
  rbc2_1: string //  none
  rca2_1: string //  none
  rab3_1: string //  none
  rbc3_1: string //  none
  rca3_1: string //  none
  rab4_1: string //  none
  rbc4_1: string //  none
  rca4_1: string //  none
  rab5_1: string //  none
  rbc5_1: string //  none
  rca5_1: string //  none
  rab6_1: string //  none
  rbc6_1: string //  none
  rca6_1: string //  none
  rab7_1: string //  none
  rbc7_1: string //  none
  rca7_1: string //  none
  rab8_1: string //  none
  rbc8_1: string //  none
  rca8_1: string //  none
  rab9_1: string //  none
  rbc9_1: string //  none
  rca9_1: string //  none
  rao_1: string //  none
  rab: string //  低压1, ab相直流线电阻
  rbc: string //  低压1, bc相直流线电阻
  rca: string //  低压1, ca相直流线电阻
  rao_dup: string //  低压1, ao相直流相电阻
  rbo_dup: string //  低压1, bo相直流相电阻
  rco_dup: string //  低压1, co相直流相电阻
  rab2_dup: string //  低压2, ab相直流线电阻
  rbc2_dup: string //  低压2, bc相直流线电阻
  rca2_dup: string //  低压2, ca相直流线电阻
  rao2_dup: string //  低压2, ao相直流相电阻
  rbo2_dup: string //  低压2, bo相直流相电阻
  rco2_dup: string //  低压2, co相直流相电阻
  bbhch: string //  高压侧线电阻不平衡差
  bbhch1: string //  none
  bbhcl: string //  低压1, 线电阻不平衡差
  bbhcl1: string //  低压1, 相电阻不平衡差
  bbhcl_2: string //  低压2, 线电阻不平衡差
  bbhcl1_2: string //  低压2, 相电阻不平衡差
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const DCResistanceFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'lsnbr',
    routine_desc: '线电阻不平衡率',
    hv_spc_desc: '线电阻不平衡率',
    dlv_desc: '线电阻不平衡率',
    is_standard: true,
    db_ignore: true
  },
  {
    name: 'psnbr',
    routine_desc: '相电阻不平衡率',
    hv_spc_desc: '相电阻不平衡率',
    dlv_desc: '相电阻不平衡率',
    is_standard: true,
    db_ignore: true
  },
  { name: 'rwd', routine_desc: '测电阻时环境温度', hv_spc_desc: '测电阻时环境温度', dlv_desc: '测电阻时环境温度' },
  {
    name: 'rab1',
    routine_desc: '高压侧1分接ab线电阻',
    hv_spc_desc: '高压串联1分接ab线电阻',
    dlv_desc: '高压侧1分接ab线电阻'
  },
  {
    name: 'rbc1',
    routine_desc: '高压侧1分接bc线电阻',
    hv_spc_desc: '高压串联1分接bc线电阻',
    dlv_desc: '高压侧1分接bc线电阻'
  },
  {
    name: 'rca1',
    routine_desc: '高压侧1分接ca线电阻',
    hv_spc_desc: '高压串联1分接ca线电阻',
    dlv_desc: '高压侧1分接ca线电阻'
  },
  {
    name: 'rab2',
    routine_desc: '高压侧2分接ab线电阻',
    hv_spc_desc: '高压串联2分接ab线电阻',
    dlv_desc: '高压侧2分接ab线电阻'
  },
  {
    name: 'rbc2',
    routine_desc: '高压侧2分接bc线电阻',
    hv_spc_desc: '高压串联2分接bc线电阻',
    dlv_desc: '高压侧2分接bc线电阻'
  },
  {
    name: 'rca2',
    routine_desc: '高压侧2分接ca线电阻',
    hv_spc_desc: '高压串联2分接ca线电阻',
    dlv_desc: '高压侧2分接ca线电阻'
  },
  {
    name: 'rab3',
    routine_desc: '高压侧3分接ab线电阻',
    hv_spc_desc: '高压串联3分接ab线电阻',
    dlv_desc: '高压侧3分接ab线电阻'
  },
  {
    name: 'rbc3',
    routine_desc: '高压侧3分接bc线电阻',
    hv_spc_desc: '高压串联3分接bc线电阻',
    dlv_desc: '高压侧3分接bc线电阻'
  },
  {
    name: 'rca3',
    routine_desc: '高压侧3分接ca线电阻',
    hv_spc_desc: '高压串联3分接ca线电阻',
    dlv_desc: '高压侧3分接ca线电阻'
  },
  {
    name: 'rab4',
    routine_desc: '高压侧4分接ab线电阻',
    hv_spc_desc: '高压串联4分接ab线电阻',
    dlv_desc: '高压侧4分接ab线电阻'
  },
  {
    name: 'rbc4',
    routine_desc: '高压侧4分接bc线电阻',
    hv_spc_desc: '高压串联4分接bc线电阻',
    dlv_desc: '高压侧4分接bc线电阻'
  },
  {
    name: 'rca4',
    routine_desc: '高压侧4分接ca线电阻',
    hv_spc_desc: '高压串联4分接ca线电阻',
    dlv_desc: '高压侧4分接ca线电阻'
  },
  {
    name: 'rab5',
    routine_desc: '高压侧5分接ab线电阻',
    hv_spc_desc: '高压串联5分接ab线电阻',
    dlv_desc: '高压侧5分接ab线电阻'
  },
  {
    name: 'rbc5',
    routine_desc: '高压侧5分接bc线电阻',
    hv_spc_desc: '高压串联5分接bc线电阻',
    dlv_desc: '高压侧5分接bc线电阻'
  },
  {
    name: 'rca5',
    routine_desc: '高压侧5分接ca线电阻',
    hv_spc_desc: '高压串联5分接ca线电阻',
    dlv_desc: '高压侧5分接ca线电阻'
  },
  {
    name: 'rab6',
    routine_desc: '高压侧6分接ab线电阻',
    hv_spc_desc: '高压串联6分接ab线电阻',
    dlv_desc: '高压侧6分接ab线电阻'
  },
  {
    name: 'rbc6',
    routine_desc: '高压侧6分接bc线电阻',
    hv_spc_desc: '高压串联6分接bc线电阻',
    dlv_desc: '高压侧6分接bc线电阻'
  },
  {
    name: 'rca6',
    routine_desc: '高压侧6分接ca线电阻',
    hv_spc_desc: '高压串联6分接ca线电阻',
    dlv_desc: '高压侧6分接ca线电阻'
  },
  {
    name: 'rab7',
    routine_desc: '高压侧7分接ab线电阻',
    hv_spc_desc: '高压串联7分接ab线电阻',
    dlv_desc: '高压侧7分接ab线电阻'
  },
  {
    name: 'rbc7',
    routine_desc: '高压侧7分接bc线电阻',
    hv_spc_desc: '高压串联7分接bc线电阻',
    dlv_desc: '高压侧7分接bc线电阻'
  },
  {
    name: 'rca7',
    routine_desc: '高压侧7分接ca线电阻',
    hv_spc_desc: '高压串联7分接ca线电阻',
    dlv_desc: '高压侧7分接ca线电阻'
  },
  {
    name: 'rab8',
    routine_desc: '高压侧8分接ab线电阻',
    hv_spc_desc: '高压串联8分接ab线电阻',
    dlv_desc: '高压侧8分接ab线电阻'
  },
  {
    name: 'rbc8',
    routine_desc: '高压侧8分接bc线电阻',
    hv_spc_desc: '高压串联8分接bc线电阻',
    dlv_desc: '高压侧8分接bc线电阻'
  },
  {
    name: 'rca8',
    routine_desc: '高压侧8分接ca线电阻',
    hv_spc_desc: '高压串联8分接ca线电阻',
    dlv_desc: '高压侧8分接ca线电阻'
  },
  {
    name: 'rab9',
    routine_desc: '高压侧9分接ab线电阻',
    hv_spc_desc: '高压串联9分接ab线电阻',
    dlv_desc: '高压侧9分接ab线电阻'
  },
  {
    name: 'rbc9',
    routine_desc: '高压侧9分接bc线电阻',
    hv_spc_desc: '高压串联9分接bc线电阻',
    dlv_desc: '高压侧9分接bc线电阻'
  },
  {
    name: 'rca9',
    routine_desc: '高压侧9分接ca线电阻',
    hv_spc_desc: '高压串联9分接ca线电阻',
    dlv_desc: '高压侧9分接ca线电阻'
  },
  {
    name: 'rao',
    routine_desc: '高压a相额定分接相电阻',
    hv_spc_desc: '高压a相串联额定分接相电阻',
    dlv_desc: '高压a相额定分接相电阻'
  },
  {
    name: 'rbo',
    routine_desc: '高压b相额定分接相电阻',
    hv_spc_desc: '高压b相串联额定分接相电阻',
    dlv_desc: '高压b相额定分接相电阻'
  },
  {
    name: 'rco',
    routine_desc: '高压c相额定分接相电阻',
    hv_spc_desc: '高压c相串联额定分接相电阻',
    dlv_desc: '高压c相额定分接相电阻'
  },
  { name: 'rao2', routine_desc: 'none', hv_spc_desc: '高压a相并联额定分接相电阻', dlv_desc: 'none' },
  { name: 'rbo2', routine_desc: 'none', hv_spc_desc: '高压b相并联额定分接相电阻', dlv_desc: 'none' },
  { name: 'rco2', routine_desc: 'none', hv_spc_desc: '高压c相并联额定分接相电阻', dlv_desc: 'none' },
  { name: 'rab1_1', routine_desc: 'none', hv_spc_desc: '高压并联1分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc1_1', routine_desc: 'none', hv_spc_desc: '高压并联1分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca1_1', routine_desc: 'none', hv_spc_desc: '高压并联1分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab2_1', routine_desc: 'none', hv_spc_desc: '高压并联2分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc2_1', routine_desc: 'none', hv_spc_desc: '高压并联2分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca2_1', routine_desc: 'none', hv_spc_desc: '高压并联2分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab3_1', routine_desc: 'none', hv_spc_desc: '高压并联3分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc3_1', routine_desc: 'none', hv_spc_desc: '高压并联3分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca3_1', routine_desc: 'none', hv_spc_desc: '高压并联3分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab4_1', routine_desc: 'none', hv_spc_desc: '高压并联4分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc4_1', routine_desc: 'none', hv_spc_desc: '高压并联4分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca4_1', routine_desc: 'none', hv_spc_desc: '高压并联4分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab5_1', routine_desc: 'none', hv_spc_desc: '高压并联5分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc5_1', routine_desc: 'none', hv_spc_desc: '高压并联5分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca5_1', routine_desc: 'none', hv_spc_desc: '高压并联5分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab6_1', routine_desc: 'none', hv_spc_desc: '高压并联6分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc6_1', routine_desc: 'none', hv_spc_desc: '高压并联6分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca6_1', routine_desc: 'none', hv_spc_desc: '高压并联6分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab7_1', routine_desc: 'none', hv_spc_desc: '高压并联7分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc7_1', routine_desc: 'none', hv_spc_desc: '高压并联7分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca7_1', routine_desc: 'none', hv_spc_desc: '高压并联7分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab8_1', routine_desc: 'none', hv_spc_desc: '高压并联8分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc8_1', routine_desc: 'none', hv_spc_desc: '高压并联8分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca8_1', routine_desc: 'none', hv_spc_desc: '高压并联8分接ca线电阻', dlv_desc: 'none' },
  { name: 'rab9_1', routine_desc: 'none', hv_spc_desc: '高压并联9分接ab线电阻', dlv_desc: 'none' },
  { name: 'rbc9_1', routine_desc: 'none', hv_spc_desc: '高压并联9分接bc线电阻', dlv_desc: 'none' },
  { name: 'rca9_1', routine_desc: 'none', hv_spc_desc: '高压并联9分接ca线电阻', dlv_desc: 'none' },
  { name: 'rao_1', routine_desc: 'none', hv_spc_desc: '高压并联额定分接相电阻', dlv_desc: 'none' },
  {
    name: 'rab',
    routine_desc: '低压ab相直流线电阻',
    hv_spc_desc: '低压ab相直流线电阻',
    dlv_desc: '低压1, ab相直流线电阻'
  },
  {
    name: 'rbc',
    routine_desc: '低压bc相直流线电阻',
    hv_spc_desc: '低压bc相直流线电阻',
    dlv_desc: '低压1, bc相直流线电阻'
  },
  {
    name: 'rca',
    routine_desc: '低压ca相直流线电阻',
    hv_spc_desc: '低压ca相直流线电阻',
    dlv_desc: '低压1, ca相直流线电阻'
  },
  {
    name: 'rao_dup',
    routine_desc: '低压ao相直流相电阻',
    hv_spc_desc: '低压ao相直流相电阻',
    dlv_desc: '低压1, ao相直流相电阻'
  },
  {
    name: 'rbo_dup',
    routine_desc: '低压bo相直流相电阻',
    hv_spc_desc: '低压bo相直流相电阻',
    dlv_desc: '低压1, bo相直流相电阻'
  },
  {
    name: 'rco_dup',
    routine_desc: '低压co相直流相电阻',
    hv_spc_desc: '低压co相直流相电阻',
    dlv_desc: '低压1, co相直流相电阻'
  },
  { name: 'rab2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, ab相直流线电阻' },
  { name: 'rbc2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, bc相直流线电阻' },
  { name: 'rca2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, ca相直流线电阻' },
  { name: 'rao2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, ao相直流相电阻' },
  { name: 'rbo2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, bo相直流相电阻' },
  { name: 'rco2_dup', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, co相直流相电阻' },
  {
    name: 'bbhch',
    routine_desc: '高压侧线电阻不平衡差',
    hv_spc_desc: '高压串联线电阻不平衡差',
    dlv_desc: '高压侧线电阻不平衡差'
  },
  { name: 'bbhch1', routine_desc: 'none', hv_spc_desc: '高压并联线电阻不平衡差', dlv_desc: 'none' },
  {
    name: 'bbhcl',
    routine_desc: '低压侧线电阻不平衡差',
    hv_spc_desc: '低压侧线电阻不平衡差',
    dlv_desc: '低压1, 线电阻不平衡差'
  },
  {
    name: 'bbhcl1',
    routine_desc: '低压侧相电阻不平衡差',
    hv_spc_desc: '低压侧相电阻不平衡差',
    dlv_desc: '低压1, 相电阻不平衡差'
  },
  { name: 'bbhcl_2', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, 线电阻不平衡差' },
  { name: 'bbhcl1_2', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压2, 相电阻不平衡差' }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class DCResistance {
  static dbOp = new CommonBeanDbOp<DCResistanceDef>(dcResistanceTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = DCResistanceFieldsDef.map((item) => {
      return item.name
    })
    console.log(DCResistanceFieldsDef.length)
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

  static insertDb(bean: DCResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, DCResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: DCResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, DCResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<DCResistanceDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
