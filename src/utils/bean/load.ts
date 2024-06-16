// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const loadTableName = 'loadRecord'

// 高压对低压1、2 === 高压对低压  三绕组     额定    双绕组
// 高压对低压1 === 高压对低压1               最大
// 高压对低压2 === 高压对低压2              最小

/**
 * 数据结构定义
 */
export class LoadDef {
  workflow_id: string
  fsbz: string // 负载损耗标准值
  zkbz: string // 阻抗标准值
  zkbz1: string // 阻抗标准值1
  fzwd: number //  负载试验时环境温度
  ckwd: string //  参考温度（75、100、120、145）
  fuab: number //  高压对低压1、2负载试验ab相电压
  fubc: number //  高压对低压1、2负载试验bc相电压
  fuca: number //  高压对低压1、2负载试验ca相电压
  fuabc: number //  高压对低压1、2负载试验三相平均电压
  fia: number //  高压对低压1、2负载试验a相电流
  fib: number //  高压对低压1、2负载试验b相电流
  fic: number //  高压对低压1、2负载试验c相电流
  fiabc: number //  高压对低压1、2负载试验三相平均电流
  fp1: number //  高压对低压1、2负载试验a相损耗
  fp2: number //  高压对低压1、2负载试验b相损耗
  fp3: number //  高压对低压1、2负载试验c相损耗
  fp: number //  高压对低压1、2负载试验总损耗
  fpj1: number //  高压对低压1、2校正到额定电流时损耗
  fpj2: number //  高压对低压1、2校正到参考温度时损耗
  fuk: number //  高压对低压1、2负载试验阻抗电压
  dyyd: number //  高压对低压1、2负载试验阻抗电压余度
  fsyd: number //  高压对低压1、2负载试验损耗余度
  fuab_1: number //  高压对低压1负载试验ab相电压
  fubc_1: number //  高压对低压1负载试验bc相电压
  fuca_1: number //  高压对低压1负载试验ca相电压
  fuabc_1: number //  高压对低压1负载试验三相平均电压
  fia_1: number //  高压对低压1负载试验a相电流
  fib_1: number //  高压对低压1负载试验b相电流
  fic_1: number //  高压对低压1负载试验c相电流
  fiabc_1: number //  高压对低压1负载试验三相平均电流
  fp1_1: number //  高压对低压1负载试验a相损耗
  fp2_1: number //  高压对低压1负载试验b相损耗
  fp3_1: number //  高压对低压1负载试验c相损耗
  fp_1: number //  高压对低压1负载试验总损耗
  fpj1_1: number //  高压对低压1校正到额定电流时损耗
  fpj2_1: number //  高压对低压1校正到参考温度时损耗
  fuk_1: number //  高压对低压1负载试验阻抗电压
  dyyd_1: number //  高压对低压1负载试验阻抗电压余度
  fsyd_1: number //  高压对低压1负载试验损耗余度
  fuab_2: number //  高压对低压2负载试验ab相电压
  fubc_2: number //  高压对低压2负载试验bc相电压
  fuca_2: number //  高压对低压2负载试验ca相电压
  fuabc_2: number //  高压对低压2负载试验三相平均电压
  fia_2: number //  高压对低压2负载试验a相电流
  fib_2: number //  高压对低压2负载试验b相电流
  fic_2: number //  高压对低压2负载试验c相电流
  fiabc_2: number //  高压对低压2负载试验三相平均电流
  fp1_2: number //  高压对低压2负载试验a相损耗
  fp2_2: number //  高压对低压2负载试验b相损耗
  fp3_2: number //  高压对低压2负载试验c相损耗
  fp_2: number //  高压对低压2负载试验总损耗
  fpj1_2: number //  高压对低压2校正到额定电流时损耗
  fpj2_2: number //  高压对低压2校正到参考温度时损耗
  fuk_2: number //  高压对低压2负载试验阻抗电压
  dyyd_2: number //  高压对低压2负载试验阻抗电压余度
  fsyd_2: number //  高压对低压2负载试验损耗余度
  fpr: string // 电阻损耗
  fpr1: string // 容量1下的电阻损耗
  fpr2: string // 容量2下的电阻损耗
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const LoadFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  {
    name: 'fsbz',
    routine_desc: '负载损耗标准值',
    hv_spc_desc: '负载损耗标准值',
    dlv_desc: '负载损耗标准值',
    is_standard: true,
    db_ignore: true
  },
  {
    name: 'zkbz',
    routine_desc: '阻抗标准值',
    hv_spc_desc: '阻抗标准值',
    dlv_desc: '阻抗标准值',
    is_standard: true,
    db_ignore: true
  },
  {
    name: 'zkbz1',
    routine_desc: 'none',
    hv_spc_desc: 'none',
    dlv_desc: '阻抗标准值1',
    is_standard: true,
    db_ignore: true
  },
  {
    name: 'fzwd',
    routine_desc: '负载试验时环境温度',
    hv_spc_desc: '负载试验时环境温度',
    dlv_desc: '负载试验时环境温度'
  },
  { name: 'ckwd', routine_desc: '参考温度', hv_spc_desc: '参考温度', dlv_desc: '参考温度（75、100、120、145）' },
  {
    name: 'fuab',
    routine_desc: '负载试验ab相电压',
    hv_spc_desc: '高压串联负载试验ab相电压',
    dlv_desc: '高压对低压1、2负载试验ab相电压'
  },
  {
    name: 'fubc',
    routine_desc: '负载试验bc相电压',
    hv_spc_desc: '高压串联负载试验bc相电压',
    dlv_desc: '高压对低压1、2负载试验bc相电压'
  },
  {
    name: 'fuca',
    routine_desc: '负载试验ca相电压',
    hv_spc_desc: '高压串联负载试验ca相电压',
    dlv_desc: '高压对低压1、2负载试验ca相电压'
  },
  {
    name: 'fuabc',
    routine_desc: '负载试验三相平均电压',
    hv_spc_desc: '高压串联负载试验三相平均电压',
    dlv_desc: '高压对低压1、2负载试验三相平均电压'
  },
  {
    name: 'fia',
    routine_desc: '负载试验a相电流',
    hv_spc_desc: '高压串联负载试验a相电流',
    dlv_desc: '高压对低压1、2负载试验a相电流'
  },
  {
    name: 'fib',
    routine_desc: '负载试验b相电流',
    hv_spc_desc: '高压串联负载试验b相电流',
    dlv_desc: '高压对低压1、2负载试验b相电流'
  },
  {
    name: 'fic',
    routine_desc: '负载试验c相电流',
    hv_spc_desc: '高压串联负载试验c相电流',
    dlv_desc: '高压对低压1、2负载试验c相电流'
  },
  {
    name: 'fiabc',
    routine_desc: '负载试验三相平均电流',
    hv_spc_desc: '高压串联负载试验三相平均电流',
    dlv_desc: '高压对低压1、2负载试验三相平均电流'
  },
  {
    name: 'fp1',
    routine_desc: '负载试验a相损耗',
    hv_spc_desc: '高压串联负载试验a相损耗',
    dlv_desc: '高压对低压1、2负载试验a相损耗'
  },
  {
    name: 'fp2',
    routine_desc: '负载试验b相损耗 ',
    hv_spc_desc: '高压串联负载试验b相损耗',
    dlv_desc: '高压对低压1、2负载试验b相损耗'
  },
  {
    name: 'fp3',
    routine_desc: '负载试验c相损耗',
    hv_spc_desc: '高压串联负载试验c相损耗',
    dlv_desc: '高压对低压1、2负载试验c相损耗'
  },
  {
    name: 'fp',
    routine_desc: '负载试验总损耗',
    hv_spc_desc: '高压串联负载试验总损耗',
    dlv_desc: '高压对低压1、2负载试验总损耗'
  },
  {
    name: 'fpj1',
    routine_desc: '校正到额定电流时损耗',
    hv_spc_desc: '高压串联校正到额定电流时损耗',
    dlv_desc: '高压对低压1、2校正到额定电流时损耗'
  },
  {
    name: 'fpj2',
    routine_desc: '校正到参考温度时损耗',
    hv_spc_desc: '高压串联校正到参考温度时损耗',
    dlv_desc: '高压对低压1、2校正到参考温度时损耗'
  },
  {
    name: 'fuk',
    routine_desc: '负载试验阻抗电压',
    hv_spc_desc: '高压串联负载试验阻抗电压',
    dlv_desc: '高压对低压1、2负载试验阻抗电压'
  },
  {
    name: 'dyyd',
    routine_desc: '负载试验阻抗电压余度',
    hv_spc_desc: '高压串联负载试验阻抗电压余度',
    dlv_desc: '高压对低压1、2负载试验阻抗电压余度'
  },
  {
    name: 'fsyd',
    routine_desc: '负载试验损耗余度',
    hv_spc_desc: '高压并联负载试验损耗余度',
    dlv_desc: '高压对低压1、2负载试验损耗余度'
  },
  {
    name: 'fuab_1',
    routine_desc: '1分接负载试验ab相电压',
    hv_spc_desc: '高压并联负载试验bc相电压',
    dlv_desc: '高压对低压1负载试验ab相电压'
  },
  {
    name: 'fubc_1',
    routine_desc: '1分接负载试验bc相电压',
    hv_spc_desc: '高压并联负载试验bc相电压',
    dlv_desc: '高压对低压1负载试验bc相电压'
  },
  {
    name: 'fuca_1',
    routine_desc: '1分接负载试验ca相电压',
    hv_spc_desc: '高压并联负载试验ca相电压',
    dlv_desc: '高压对低压1负载试验ca相电压'
  },
  {
    name: 'fuabc_1',
    routine_desc: '1分接试验三相平均电压',
    hv_spc_desc: '高压并联负载试验三相平均电压',
    dlv_desc: '高压对低压1负载试验三相平均电压'
  },
  {
    name: 'fia_1',
    routine_desc: '1分接负载试验a相电流',
    hv_spc_desc: '高压并联负载试验a相电流',
    dlv_desc: '高压对低压1负载试验a相电流'
  },
  {
    name: 'fib_1',
    routine_desc: '1分接负载试验b相电流',
    hv_spc_desc: '高压并联负载试验b相电流',
    dlv_desc: '高压对低压1负载试验b相电流'
  },
  {
    name: 'fic_1',
    routine_desc: '1分接负载试验c相电流',
    hv_spc_desc: '高压并联负载试验c相电流',
    dlv_desc: '高压对低压1负载试验c相电流'
  },
  {
    name: 'fiabc_1',
    routine_desc: '1分接试验三相平均电流',
    hv_spc_desc: '高压并联负载试验三相平均电流',
    dlv_desc: '高压对低压1负载试验三相平均电流'
  },
  {
    name: 'fp1_1',
    routine_desc: '1分接负载试验a相损耗',
    hv_spc_desc: '高压并联负载试验a相损耗',
    dlv_desc: '高压对低压1负载试验a相损耗'
  },
  {
    name: 'fp2_1',
    routine_desc: '1分接负载试验b相损耗',
    hv_spc_desc: '高压并联负载试验b相损耗',
    dlv_desc: '高压对低压1负载试验b相损耗'
  },
  {
    name: 'fp3_1',
    routine_desc: '1分接负载试验c相损耗',
    hv_spc_desc: '高压并联负载试验c相损耗',
    dlv_desc: '高压对低压1负载试验c相损耗'
  },
  {
    name: 'fp_1',
    routine_desc: '1分接负载试验总损耗',
    hv_spc_desc: '高压并联负载试验总损耗',
    dlv_desc: '高压对低压1负载试验总损耗'
  },
  {
    name: 'fpj1_1',
    routine_desc: '1分接校正到额定电流损耗',
    hv_spc_desc: '高压并联校正到额定电流时损耗',
    dlv_desc: '高压对低压1校正到额定电流时损耗'
  },
  {
    name: 'fpj2_1',
    routine_desc: '1分接校正到参考温度损耗',
    hv_spc_desc: '高压并联校正到参考温度时损耗',
    dlv_desc: '高压对低压1校正到参考温度时损耗'
  },
  {
    name: 'fuk_1',
    routine_desc: '1分接负载试验阻抗电压',
    hv_spc_desc: '高压并联负载试验阻抗电压',
    dlv_desc: '高压对低压1负载试验阻抗电压'
  },
  {
    name: 'dyyd_1',
    routine_desc: '1分接试验阻抗电压余度',
    hv_spc_desc: '高压并联负载试验阻抗电压余度',
    dlv_desc: '高压对低压1负载试验阻抗电压余度'
  },
  {
    name: 'fsyd_1',
    routine_desc: '1分接负载试验损耗余度',
    hv_spc_desc: '高压并联负载试验损耗余度',
    dlv_desc: '高压对低压1负载试验损耗余度'
  },
  {
    name: 'fuab_2',
    routine_desc: '末分接负载试验ab相电压',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验ab相电压'
  },
  {
    name: 'fubc_2',
    routine_desc: '末分接负载试验bc相电压',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验bc相电压'
  },
  {
    name: 'fuca_2',
    routine_desc: '末分接负载试验ca相电压',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验ca相电压'
  },
  {
    name: 'fuabc_2',
    routine_desc: '末分接试验三相平均电压',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验三相平均电压'
  },
  { name: 'fia_2', routine_desc: '末分接负载试验a相电流', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验a相电流' },
  { name: 'fib_2', routine_desc: '末分接负载试验b相电流', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验b相电流' },
  { name: 'fic_2', routine_desc: '末分接负载试验c相电流', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验c相电流' },
  {
    name: 'fiabc_2',
    routine_desc: '末分接试验三相平均电流',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验三相平均电流'
  },
  { name: 'fp1_2', routine_desc: '末分接负载试验a相损耗', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验a相损耗' },
  { name: 'fp2_2', routine_desc: '末分接负载试验b相损耗', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验b相损耗' },
  { name: 'fp3_2', routine_desc: '末分接负载试验c相损耗', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验c相损耗' },
  { name: 'fp_2', routine_desc: '末分接负载试验总损耗', hv_spc_desc: 'none', dlv_desc: '高压对低压2负载试验总损耗' },
  {
    name: 'fpj1_2',
    routine_desc: '末分接校正额定电流损耗',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2校正到额定电流时损耗'
  },
  {
    name: 'fpj2_2',
    routine_desc: '末分接校正参考温度损耗',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2校正到参考温度时损耗'
  },
  {
    name: 'fuk_2',
    routine_desc: '末分接负载试验阻抗电压',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验阻抗电压'
  },
  {
    name: 'dyyd_2',
    routine_desc: '末分接试验阻抗电压余度',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验阻抗电压余度'
  },
  {
    name: 'fsyd_2',
    routine_desc: '末分接负载试验损耗余度',
    hv_spc_desc: 'none',
    dlv_desc: '高压对低压2负载试验损耗余度'
  },
  {
    name: 'fpr',
    routine_desc: '电阻损耗',
    hv_spc_desc: '电阻损耗',
    dlv_desc: '电阻损耗',
    db_ignore: true
  },
  {
    name: 'fpr1',
    routine_desc: 'none',
    hv_spc_desc: 'none',
    dlv_desc: '容量1下的电阻损耗',
    db_ignore: true
  },
  {
    name: 'fpr2',
    routine_desc: 'none',
    hv_spc_desc: 'none',
    dlv_desc: '容量2下的电阻损耗',
    db_ignore: true
  }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class Load {
  static dbOp = new CommonBeanDbOp<LoadDef>(loadTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = LoadFieldsDef.map((item) => {
      return item.name
    })
    console.log(LoadFieldsDef.length)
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

  static insertDb(bean: LoadDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, LoadFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: LoadDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, LoadFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<LoadDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
