// 电压比数据
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '../database/commonBeanDbOp'

const voltageRatioTableName = 'voltageRatioRecord'

/**
 * 数据结构定义
 */
export class VoltageRatioDef {
  workflow_id: string
  fjdy1: number
  fjdy2: number
  fjdy3: number
  fjdy4: number
  fjdy5: number
  fjdy6: number
  fjdy7: number
  fjdy8: number
  fjdy9: number
  bz1: number
  bz2: number
  bz3: number
  bz4: number
  bz5: number
  bz6: number
  bz7: number
  bz8: number
  bz9: number
  wca1: number
  wcb1: number
  wcc1: number
  wca2: number
  wcb2: number
  wcc2: number
  wca3: number
  wcb3: number
  wcc3: number
  wca4: number
  wcb4: number
  wcc4: number
  wca5: number
  wcb5: number
  wcc5: number
  wca6: number
  wcb6: number
  wcc6: number
  wca7: number
  wcb7: number
  wcc7: number
  wca8: number
  wcb8: number
  wcc8: number
  wca9: number
  wcb9: number
  wcc9: number
  fjdy1_2: number
  fjdy2_2: number
  fjdy3_2: number
  fjdy4_2: number
  fjdy5_2: number
  fjdy6_2: number
  fjdy7_2: number
  fjdy8_2: number
  fjdy9_2: number
  bz1_2: number
  bz2_2: number
  bz3_2: number
  bz4_2: number
  bz5_2: number
  bz6_2: number
  bz7_2: number
  bz8_2: number
  bz9_2: number
  wca1_2: number
  wcb1_2: number
  wcc1_2: number
  wca2_2: number
  wcb2_2: number
  wcc2_2: number
  wca3_2: number
  wcb3_2: number
  wcc3_2: number
  wca4_2: number
  wcb4_2: number
  wcc4_2: number
  wca5_2: number
  wcb5_2: number
  wcc5_2: number
  wca6_2: number
  wcb6_2: number
  wcc6_2: number
  wca7_2: number
  wcb7_2: number
  wcc7_2: number
  wca8_2: number
  wcb8_2: number
  wcc8_2: number
  wca9_2: number
  wcb9_2: number
  wcc9_2: number
  ljz1: string
  ljz2: string

  standard: number // 标准值：取±0.5与±0.1*ZKBZ之间的最小值，本地使用，不传到数据库
  conclusion: boolean // 变比结论，本地使用，不传到数据库
  maxv: number // 本地使用，不传到数据库
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const VoltageRatioFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'fjdy1',
    routine_desc: '高压侧1分接电压',
    hv_spc_desc: '高压串联高压侧1分接电压',
    dlv_desc: '高压侧1分接电压',
    is_standard: true
  },
  {
    name: 'fjdy2',
    routine_desc: '高压侧2分接电压',
    hv_spc_desc: '高压串联高压侧2分接电压',
    dlv_desc: '高压侧2分接电压',
    is_standard: true
  },
  {
    name: 'fjdy3',
    routine_desc: '高压侧3分接电压',
    hv_spc_desc: '高压串联高压侧3分接电压',
    dlv_desc: '高压侧3分接电压',
    is_standard: true
  },
  {
    name: 'fjdy4',
    routine_desc: '高压侧4分接电压',
    hv_spc_desc: '高压串联高压侧4分接电压',
    dlv_desc: '高压侧4分接电压',
    is_standard: true
  },
  {
    name: 'fjdy5',
    routine_desc: '高压侧5分接电压',
    hv_spc_desc: '高压串联高压侧5分接电压',
    dlv_desc: '高压侧5分接电压',
    is_standard: true
  },
  {
    name: 'fjdy6',
    routine_desc: '高压侧6分接电压',
    hv_spc_desc: '高压串联高压侧6分接电压',
    dlv_desc: '高压侧6分接电压',
    is_standard: true
  },
  {
    name: 'fjdy7',
    routine_desc: '高压侧7分接电压',
    hv_spc_desc: '高压串联高压侧7分接电压',
    dlv_desc: '高压侧7分接电压',
    is_standard: true
  },
  {
    name: 'fjdy8',
    routine_desc: '高压侧8分接电压',
    hv_spc_desc: '高压串联高压侧8分接电压',
    dlv_desc: '高压侧8分接电压',
    is_standard: true
  },
  {
    name: 'fjdy9',
    routine_desc: '高压侧9分接电压',
    hv_spc_desc: '高压串联高压侧9分接电压',
    dlv_desc: '高压侧9分接电压',
    is_standard: true
  },
  {
    name: 'bz1',
    routine_desc: '1分接高、低压比值',
    hv_spc_desc: '高压串联1分接高、低压比值',
    dlv_desc: '高压对低压1, 1分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz2',
    routine_desc: '2分接高、低压比值',
    hv_spc_desc: '高压串联2分接高、低压比值',
    dlv_desc: '高压对低压1, 2分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz3',
    routine_desc: '3分接高、低压比值',
    hv_spc_desc: '高压串联3分接高、低压比值',
    dlv_desc: '高压对低压1, 3分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz4',
    routine_desc: '4分接高、低压比值',
    hv_spc_desc: '高压串联4分接高、低压比值',
    dlv_desc: '高压对低压1, 4分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz5',
    routine_desc: '5分接高、低压比值',
    hv_spc_desc: '高压串联5分接高、低压比值',
    dlv_desc: '高压对低压1, 5分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz6',
    routine_desc: '6分接高、低压比值',
    hv_spc_desc: '高压串联6分接高、低压比值',
    dlv_desc: '高压对低压1, 6分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz7',
    routine_desc: '7分接高、低压比值',
    hv_spc_desc: '高压串联7分接高、低压比值',
    dlv_desc: '高压对低压1, 7分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz8',
    routine_desc: '8分接高、低压比值',
    hv_spc_desc: '高压串联8分接高、低压比值',
    dlv_desc: '高压对低压1, 8分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz9',
    routine_desc: '9分接高、低压比值',
    hv_spc_desc: '高压串联9分接高、低压比值',
    dlv_desc: '高压对低压1, 9分接高、低压比值',
    is_standard: true
  },
  {
    name: 'wca1',
    routine_desc: '1分接a相误差百分数',
    hv_spc_desc: '高压串联1分接a相误差百分数',
    dlv_desc: '高压对低压1, 1分接a相误差百分数'
  },
  {
    name: 'wcb1',
    routine_desc: '1分接b相误差百分数',
    hv_spc_desc: '高压串联1分接b相误差百分数',
    dlv_desc: '高压对低压1, 1分接b相误差百分数'
  },
  {
    name: 'wcc1',
    routine_desc: '1分接c相误差百分数',
    hv_spc_desc: '高压串联1分接c相误差百分数',
    dlv_desc: '高压对低压1, 1分接c相误差百分数'
  },
  {
    name: 'wca2',
    routine_desc: '2分接a相误差百分数',
    hv_spc_desc: '高压串联2分接a相误差百分数',
    dlv_desc: '高压对低压1, 2分接a相误差百分数'
  },
  {
    name: 'wcb2',
    routine_desc: '2分接b相误差百分数',
    hv_spc_desc: '高压串联2分接b相误差百分数',
    dlv_desc: '高压对低压1, 2分接b相误差百分数'
  },
  {
    name: 'wcc2',
    routine_desc: '2分接c相误差百分数',
    hv_spc_desc: '高压串联2分接c相误差百分数',
    dlv_desc: '高压对低压1, 2分接c相误差百分数'
  },
  {
    name: 'wca3',
    routine_desc: '3分接a相误差百分数',
    hv_spc_desc: '高压串联3分接a相误差百分数',
    dlv_desc: '高压对低压1, 3分接a相误差百分数'
  },
  {
    name: 'wcb3',
    routine_desc: '3分接b相误差百分数',
    hv_spc_desc: '高压串联3分接b相误差百分数',
    dlv_desc: '高压对低压1, 3分接b相误差百分数'
  },
  {
    name: 'wcc3',
    routine_desc: '3分接c相误差百分数',
    hv_spc_desc: '高压串联3分接c相误差百分数',
    dlv_desc: '高压对低压1, 3分接c相误差百分数'
  },
  {
    name: 'wca4',
    routine_desc: '4分接a相误差百分数',
    hv_spc_desc: '高压串联4分接a相误差百分数',
    dlv_desc: '高压对低压1, 4分接a相误差百分数'
  },
  {
    name: 'wcb4',
    routine_desc: '4分接b相误差百分数',
    hv_spc_desc: '高压串联4分接b相误差百分数',
    dlv_desc: '高压对低压1, 4分接b相误差百分数'
  },
  {
    name: 'wcc4',
    routine_desc: '4分接c相误差百分数',
    hv_spc_desc: '高压串联4分接c相误差百分数',
    dlv_desc: '高压对低压1, 4分接c相误差百分数'
  },
  {
    name: 'wca5',
    routine_desc: '5分接a相误差百分数',
    hv_spc_desc: '高压串联5分接a相误差百分数',
    dlv_desc: '高压对低压1, 5分接a相误差百分数'
  },
  {
    name: 'wcb5',
    routine_desc: '5分接b相误差百分数',
    hv_spc_desc: '高压串联5分接b相误差百分数',
    dlv_desc: '高压对低压1, 5分接b相误差百分数'
  },
  {
    name: 'wcc5',
    routine_desc: '5分接c相误差百分数',
    hv_spc_desc: '高压串联5分接c相误差百分数',
    dlv_desc: '高压对低压1, 5分接c相误差百分数'
  },
  {
    name: 'wca6',
    routine_desc: '6分接a相误差百分数',
    hv_spc_desc: '高压串联6分接a相误差百分数',
    dlv_desc: '高压对低压1, 6分接a相误差百分数'
  },
  {
    name: 'wcb6',
    routine_desc: '6分接b相误差百分数',
    hv_spc_desc: '高压串联6分接b相误差百分数',
    dlv_desc: '高压对低压1, 6分接b相误差百分数'
  },
  {
    name: 'wcc6',
    routine_desc: '6分接c相误差百分数',
    hv_spc_desc: '高压串联6分接c相误差百分数',
    dlv_desc: '高压对低压1, 6分接c相误差百分数'
  },
  {
    name: 'wca7',
    routine_desc: '7分接a相误差百分数',
    hv_spc_desc: '高压串联7分接a相误差百分数',
    dlv_desc: '高压对低压1, 7分接a相误差百分数'
  },
  {
    name: 'wcb7',
    routine_desc: '7分接b相误差百分数',
    hv_spc_desc: '高压串联7分接b相误差百分数',
    dlv_desc: '高压对低压1, 7分接b相误差百分数'
  },
  {
    name: 'wcc7',
    routine_desc: '7分接c相误差百分数',
    hv_spc_desc: '高压串联7分接c相误差百分数',
    dlv_desc: '高压对低压1, 7分接c相误差百分数'
  },
  {
    name: 'wca8',
    routine_desc: '8分接a相误差百分数',
    hv_spc_desc: '高压串联8分接a相误差百分数',
    dlv_desc: '高压对低压1, 8分接a相误差百分数'
  },
  {
    name: 'wcb8',
    routine_desc: '8分接b相误差百分数',
    hv_spc_desc: '高压串联8分接b相误差百分数',
    dlv_desc: '高压对低压1, 8分接b相误差百分数'
  },
  {
    name: 'wcc8',
    routine_desc: '8分接c相误差百分数',
    hv_spc_desc: '高压串联8分接c相误差百分数',
    dlv_desc: '高压对低压1, 8分接c相误差百分数'
  },
  {
    name: 'wca9',
    routine_desc: '9分接a相误差百分数',
    hv_spc_desc: '高压串联9分接a相误差百分数',
    dlv_desc: '高压对低压1, 9分接a相误差百分数'
  },
  {
    name: 'wcb9',
    routine_desc: '9分接b相误差百分数',
    hv_spc_desc: '高压串联9分接b相误差百分数',
    dlv_desc: '高压对低压1, 9分接b相误差百分数'
  },
  {
    name: 'wcc9',
    routine_desc: '9分接c相误差百分数',
    hv_spc_desc: '高压串联9分接c相误差百分数',
    dlv_desc: '高压对低压1, 9分接c相误差百分数'
  },
  {
    name: 'fjdy1_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧1分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy2_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧2分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy3_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧3分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy4_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧4分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy5_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧5分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy6_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧6分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy7_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧7分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy8_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧8分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'fjdy9_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联高压侧9分接电压',
    dlv_desc: 'none'
  },
  {
    name: 'bz1_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联1分接高、低压比值',
    dlv_desc: '高压对低压2, 1分接高、低压比值',
    is_standard: true
  },
  {
    name: 'bz2_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联2分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz3_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联3分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz4_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联4分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz5_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联5分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz6_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联6分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz7_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联7分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz8_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联8分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'bz9_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联9分接高、低压比值',
    dlv_desc: 'none'
  },
  {
    name: 'wca1_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联1分接a相误差百分数',
    dlv_desc: '高压对低压2, 1分接a相误差百分数'
  },
  {
    name: 'wcb1_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联1分接b相误差百分数',
    dlv_desc: '高压对低压2, 1分接b相误差百分数'
  },
  {
    name: 'wcc1_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联1分接c相误差百分数',
    dlv_desc: '高压对低压2, 1分接c相误差百分数'
  },
  {
    name: 'wca2_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联2分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb2_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联2分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc2_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联2分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca3_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联3分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb3_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联3分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc3_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联3分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca4_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联4分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb4_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联4分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc4_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联4分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca5_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联5分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb5_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联5分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc5_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联5分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca6_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联6分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb6_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联6分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc6_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联6分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca7_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联7分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb7_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联7分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc7_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联7分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca8_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联8分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb8_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联8分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc8_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联8分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wca9_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联9分接a相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcb9_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联9分接b相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'wcc9_2',
    routine_desc: 'none',
    hv_spc_desc: '高压并联9分接c相误差百分数',
    dlv_desc: 'none'
  },
  {
    name: 'ljz1',
    routine_desc: '实测变压器连接组别',
    hv_spc_desc: 'none',
    dlv_desc: '实测变压器连接组别1'
  },
  {
    name: 'ljz2',
    routine_desc: 'none',
    hv_spc_desc: 'none',
    dlv_desc: '实测变压器连接组别2'
  }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class VoltageRatio {
  static dbOp = new CommonBeanDbOp<VoltageRatioDef>(voltageRatioTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = VoltageRatioFieldsDef.map((item) => {
      return item.name
    })
    console.log(VoltageRatioFieldsDef.length)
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

  static insertDb(bean: VoltageRatioDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, VoltageRatioFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: VoltageRatioDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, VoltageRatioFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<VoltageRatioDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
