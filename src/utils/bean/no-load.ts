import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '../database/commonBeanDbOp'


// 只用100%的计算和做报告

const noLoadTableName = 'noLoadRecord'
/**
 * 数据结构定义
 */
export class NoLoadDef {
  workflow_id: string
  iobz: string // 空载电流标准值
  ksbz: string // 空载损耗标准值
  kuab: number //  空载试验ab相电压
  kubc: number //  空载试验bc相电压
  kuca: number //  空载试验ca相电压
  kuabc: number //  空载试验三相平均电压
  kia: number //  空载试验a相电流
  kib: number //  空载试验b相电流
  kic: number //  空载试验c相电流
  kiabc: number //  空载试验三相平均电流
  kpa: number //  空载试验a相损耗
  kpb: number //  空载试验b相损耗
  kpc: number //  空载试验c相损耗
  kpabc: number //  空载试验总损耗
  kpj: number //  空载试验总损耗校正值
  kio: number //  空载电流百分数
  dlyd: number //  空载试验空载电流余度
  ksyd: number //  空载试验损耗余度
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const NoLoadFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'iobz',
    routine_desc: '空载电流标准值',
    hv_spc_desc: '空载电流标准值',
    dlv_desc: '空载电流标准值',
    is_standard: true,
    db_ignore: true
  },
  {
    name: 'ksbz',
    routine_desc: '空载损耗标准值',
    hv_spc_desc: '空载损耗标准值',
    dlv_desc: '空载损耗标准值',
    is_standard: true,
    db_ignore: true
  },
  { name: 'kuab', routine_desc: '空载试验ab相电压', hv_spc_desc: '空载试验ab相电压', dlv_desc: '空载试验ab相电压' },
  { name: 'kubc', routine_desc: '空载试验bc相电压', hv_spc_desc: '空载试验bc相电压', dlv_desc: '空载试验bc相电压' },
  { name: 'kuca', routine_desc: '空载试验ca相电压', hv_spc_desc: '空载试验ca相电压', dlv_desc: '空载试验ca相电压' },
  {
    name: 'kuabc',
    routine_desc: '空载试验三相平均电压',
    hv_spc_desc: '空载试验三相平均电压',
    dlv_desc: '空载试验三相平均电压'
  },
  { name: 'kia', routine_desc: '空载试验a相电流', hv_spc_desc: '空载试验a相电流', dlv_desc: '空载试验a相电流' },
  { name: 'kib', routine_desc: '空载试验b相电流', hv_spc_desc: '空载试验b相电流', dlv_desc: '空载试验b相电流' },
  { name: 'kic', routine_desc: '空载试验c相电流', hv_spc_desc: '空载试验c相电流', dlv_desc: '空载试验c相电流' },
  {
    name: 'kiabc',
    routine_desc: '空载试验三相平均电流',
    hv_spc_desc: '空载试验三相平均电流',
    dlv_desc: '空载试验三相平均电流'
  },
  { name: 'kpa', routine_desc: '空载试验a相损耗', hv_spc_desc: '空载试验a相损耗', dlv_desc: '空载试验a相损耗' },
  { name: 'kpb', routine_desc: '空载试验b相损耗', hv_spc_desc: '空载试验b相损耗', dlv_desc: '空载试验b相损耗' },
  { name: 'kpc', routine_desc: '空载试验c相损耗', hv_spc_desc: '空载试验c相损耗', dlv_desc: '空载试验c相损耗' },
  { name: 'kpabc', routine_desc: '空载试验总损耗', hv_spc_desc: '空载试验总损耗', dlv_desc: '空载试验总损耗' },
  {
    name: 'kpj',
    routine_desc: '空载试验总损耗校正值',
    hv_spc_desc: '空载试验总损耗校正值',
    dlv_desc: '空载试验总损耗校正值'
  },
  { name: 'kio', routine_desc: '空载电流百分数', hv_spc_desc: '空载电流百分数', dlv_desc: '空载电流百分数' },
  {
    name: 'dlyd',
    routine_desc: '空载试验空载电流余度',
    hv_spc_desc: '空载试验空载电流余度',
    dlv_desc: '空载试验空载电流余度'
  },
  { name: 'ksyd', routine_desc: '空载试验损耗余度', hv_spc_desc: '空载试验损耗余度', dlv_desc: '空载试验损耗余度' }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class NoLoad {
  static dbOp = new CommonBeanDbOp<NoLoadDef>(noLoadTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = NoLoadFieldsDef.map((item) => {
      return item.name
    })
    console.log(NoLoadFieldsDef.length)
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

  static insertDb(bean: NoLoadDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, NoLoadFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: NoLoadDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, NoLoadFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<NoLoadDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
