// 噪声实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const noiseTableName = 'noiseRecord'

/**
 * 数据结构定义
 */
export class NoiseDef {
  workflow_id: string
  zsdy: number //  噪声试验施加电压
  zsbz: string //  标准噪声值
  zsxz: string //  环境修正值
  zsd1: number //  实测噪声值点1
  qbjzsd1: number //  测量前背景噪声值点1
  hbjzsd1: number //  测量后背景噪声值点1
  zsd2: number //  实测噪声值点2
  qbjzsd2: number //  测量前背景噪声值点2
  hbjzsd2: number //  测量后背景噪声值点2
  zsd3: number //  实测噪声值点3
  qbjzsd3: number //  测量前背景噪声值点3
  hbjzsd3: number //  测量后背景噪声值点3
  zsd4: number //  实测噪声值点4
  qbjzsd4: number //  测量前背景噪声值点4
  hbjzsd4: number //  测量后背景噪声值点4
  zsd5: number //  实测噪声值点5
  qbjzsd5: number //  测量前背景噪声值点5
  hbjzsd5: number //  测量后背景噪声值点5
  zsd6: number //  实测噪声值点6
  qbjzsd6: number //  测量前背景噪声值点6
  hbjzsd6: number //  测量后背景噪声值点6
  zsd7: number //  实测噪声值点7
  qbjzsd7: number //  测量前背景噪声值点7
  hbjzsd7: number //  测量后背景噪声值点7
  zsd8: number //  实测噪声值点8
  qbjzsd8: number //  测量前背景噪声值点8
  hbjzsd8: number //  测量后背景噪声值点8
  zsd9: number //  实测噪声值点9
  qbjzsd9: number //  测量前背景噪声值点9
  hbjzsd9: number //  测量后背景噪声值点9
  zsd10: number //  实测噪声值点10
  qbjzsd10: number //  测量前背景噪声值点10
  hbjzsd10: number //  测量后背景噪声值点10
  zsd11: number //  实测噪声值点11
  qbjzsd11: number //  测量前背景噪声值点11
  hbjzsd11: number //  测量后背景噪声值点11
  zsd12: number //  实测噪声值点12
  qbjzsd12: number //  测量前背景噪声值点12
  hbjzsd12: number //  测量后背景噪声值点12
  length: number
  width: number
  height: number
  an_af: string
  ip: string
  distance: number
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const NoiseFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'zsdy', routine_desc: '试验电压(V)', hv_spc_desc: '试验电压(V)', dlv_desc: '试验电压(V)' },
  { name: 'zsbz', routine_desc: '噪声标准值(dB)', hv_spc_desc: '噪声标准值(dB)', dlv_desc: '噪声标准值(dB)', is_standard: true },
  { name: 'zsxz', routine_desc: '环境修正值', hv_spc_desc: '环境修正值', dlv_desc: '环境修正值' },
  { name: 'length', routine_desc: '长(m)', hv_spc_desc: '长(m)', dlv_desc: '长(m)' },
  { name: 'width', routine_desc: '宽(m)', hv_spc_desc: '宽(m)', dlv_desc: '宽(m)' },
  { name: 'height', routine_desc: '高(m)', hv_spc_desc: '高(m)', dlv_desc: '高(m)' },
  { name: 'an_af', routine_desc: 'AN AF', hv_spc_desc: 'AN AF', dlv_desc: 'AN AF' },
  { name: 'ip', routine_desc: '产品状态', hv_spc_desc: '产品状态', dlv_desc: '产品状态' },
  { name: 'distance', routine_desc: '测量距离(m)', hv_spc_desc: '测量距离(m)', dlv_desc: '测量距离(m)' },
  { name: 'zsd1', routine_desc: '实测噪声值点1(dB)', hv_spc_desc: '实测噪声值点1(dB)', dlv_desc: '实测噪声值点1(dB)' },
  {
    name: 'qbjzsd1',
    routine_desc: '测量前背景噪声值点1(dB)',
    hv_spc_desc: '测量前背景噪声值点1(dB)',
    dlv_desc: '测量前背景噪声值点1(dB)'
  },
  {
    name: 'hbjzsd1',
    routine_desc: '测量后背景噪声值点1(dB)',
    hv_spc_desc: '测量后背景噪声值点1(dB)',
    dlv_desc: '测量后背景噪声值点1(dB)'
  },
  { name: 'zsd2', routine_desc: '实测噪声值点2(dB)', hv_spc_desc: '实测噪声值点2(dB)', dlv_desc: '实测噪声值点2(dB)' },
  {
    name: 'qbjzsd2',
    routine_desc: '测量前背景噪声值点2(dB)',
    hv_spc_desc: '测量前背景噪声值点2(dB)',
    dlv_desc: '测量前背景噪声值点2(dB)'
  },
  {
    name: 'hbjzsd2',
    routine_desc: '测量后背景噪声值点2(dB)',
    hv_spc_desc: '测量后背景噪声值点2(dB)',
    dlv_desc: '测量后背景噪声值点2(dB)'
  },
  { name: 'zsd3', routine_desc: '实测噪声值点3(dB)', hv_spc_desc: '实测噪声值点3(dB)', dlv_desc: '实测噪声值点3(dB)' },
  {
    name: 'qbjzsd3',
    routine_desc: '测量前背景噪声值点3(dB)',
    hv_spc_desc: '测量前背景噪声值点3(dB)',
    dlv_desc: '测量前背景噪声值点3(dB)'
  },
  {
    name: 'hbjzsd3',
    routine_desc: '测量后背景噪声值点3(dB)',
    hv_spc_desc: '测量后背景噪声值点3(dB)',
    dlv_desc: '测量后背景噪声值点3(dB)'
  },
  { name: 'zsd4', routine_desc: '实测噪声值点4(dB)', hv_spc_desc: '实测噪声值点4(dB)', dlv_desc: '实测噪声值点4(dB)' },
  {
    name: 'qbjzsd4',
    routine_desc: '测量前背景噪声值点4(dB)',
    hv_spc_desc: '测量前背景噪声值点4(dB)',
    dlv_desc: '测量前背景噪声值点4(dB)'
  },
  {
    name: 'hbjzsd4',
    routine_desc: '测量后背景噪声值点4(dB)',
    hv_spc_desc: '测量后背景噪声值点4(dB)',
    dlv_desc: '测量后背景噪声值点4(dB)'
  },
  { name: 'zsd5', routine_desc: '实测噪声值点5(dB)', hv_spc_desc: '实测噪声值点5(dB)', dlv_desc: '实测噪声值点5(dB)' },
  {
    name: 'qbjzsd5',
    routine_desc: '测量前背景噪声值点5(dB)',
    hv_spc_desc: '测量前背景噪声值点5(dB)',
    dlv_desc: '测量前背景噪声值点5(dB)'
  },
  {
    name: 'hbjzsd5',
    routine_desc: '测量后背景噪声值点5(dB)',
    hv_spc_desc: '测量后背景噪声值点5(dB)',
    dlv_desc: '测量后背景噪声值点5(dB)'
  },
  { name: 'zsd6', routine_desc: '实测噪声值点6(dB)', hv_spc_desc: '实测噪声值点6(dB)', dlv_desc: '实测噪声值点6(dB)' },
  {
    name: 'qbjzsd6',
    routine_desc: '测量前背景噪声值点6(dB)',
    hv_spc_desc: '测量前背景噪声值点6(dB)',
    dlv_desc: '测量前背景噪声值点6(dB)'
  },
  {
    name: 'hbjzsd6',
    routine_desc: '测量后背景噪声值点6(dB)',
    hv_spc_desc: '测量后背景噪声值点6(dB)',
    dlv_desc: '测量后背景噪声值点6(dB)'
  },
  { name: 'zsd7', routine_desc: '实测噪声值点7(dB)', hv_spc_desc: '实测噪声值点7(dB)', dlv_desc: '实测噪声值点7(dB)' },
  {
    name: 'qbjzsd7',
    routine_desc: '测量前背景噪声值点7(dB)',
    hv_spc_desc: '测量前背景噪声值点7(dB)',
    dlv_desc: '测量前背景噪声值点7(dB)'
  },
  {
    name: 'hbjzsd7',
    routine_desc: '测量后背景噪声值点7(dB)',
    hv_spc_desc: '测量后背景噪声值点7(dB)',
    dlv_desc: '测量后背景噪声值点7(dB)'
  },
  { name: 'zsd8', routine_desc: '实测噪声值点8(dB)', hv_spc_desc: '实测噪声值点8(dB)', dlv_desc: '实测噪声值点8(dB)' },
  {
    name: 'qbjzsd8',
    routine_desc: '测量前背景噪声值点8(dB)',
    hv_spc_desc: '测量前背景噪声值点8(dB)',
    dlv_desc: '测量前背景噪声值点8(dB)'
  },
  {
    name: 'hbjzsd8',
    routine_desc: '测量后背景噪声值点8(dB)',
    hv_spc_desc: '测量后背景噪声值点8(dB)',
    dlv_desc: '测量后背景噪声值点8(dB)'
  },
  { name: 'zsd9', routine_desc: '实测噪声值点9(dB)', hv_spc_desc: '实测噪声值点9(dB)', dlv_desc: '实测噪声值点9(dB)' },
  {
    name: 'qbjzsd9',
    routine_desc: '测量前背景噪声值点9(dB)',
    hv_spc_desc: '测量前背景噪声值点9(dB)',
    dlv_desc: '测量前背景噪声值点9(dB)'
  },
  {
    name: 'hbjzsd9',
    routine_desc: '测量后背景噪声值点9(dB)',
    hv_spc_desc: '测量后背景噪声值点9(dB)',
    dlv_desc: '测量后背景噪声值点9(dB)'
  },
  { name: 'zsd10', routine_desc: '实测噪声值点10(dB)', hv_spc_desc: '实测噪声值点10(dB)', dlv_desc: '实测噪声值点10(dB)' },
  {
    name: 'qbjzsd10',
    routine_desc: '测量前背景噪声值点10(dB)',
    hv_spc_desc: '测量前背景噪声值点10(dB)',
    dlv_desc: '测量前背景噪声值点10(dB)'
  },
  {
    name: 'hbjzsd10',
    routine_desc: '测量后背景噪声值点10(dB)',
    hv_spc_desc: '测量后背景噪声值点10(dB)',
    dlv_desc: '测量后背景噪声值点10(dB)'
  },
  { name: 'zsd11', routine_desc: '实测噪声值点11(dB)', hv_spc_desc: '实测噪声值点11(dB)', dlv_desc: '实测噪声值点11(dB)' },
  {
    name: 'qbjzsd11',
    routine_desc: '测量前背景噪声值点11(dB)',
    hv_spc_desc: '测量前背景噪声值点11(dB)',
    dlv_desc: '测量前背景噪声值点11(dB)'
  },
  {
    name: 'hbjzsd11',
    routine_desc: '测量后背景噪声值点11(dB)',
    hv_spc_desc: '测量后背景噪声值点11(dB)',
    dlv_desc: '测量后背景噪声值点11(dB)'
  },
  { name: 'zsd12', routine_desc: '实测噪声值点12(dB)', hv_spc_desc: '实测噪声值点12(dB)', dlv_desc: '实测噪声值点12(dB)' },
  {
    name: 'qbjzsd12',
    routine_desc: '测量前背景噪声值点12(dB)',
    hv_spc_desc: '测量前背景噪声值点12(dB)',
    dlv_desc: '测量前背景噪声值点12(dB)'
  },
  {
    name: 'hbjzsd12',
    routine_desc: '测量后背景噪声值点12(dB)',
    hv_spc_desc: '测量后背景噪声值点12(dB)',
    dlv_desc: '测量后背景噪声值点12(dB)'
  }
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class Noise {
  static dbOp = new CommonBeanDbOp<NoiseDef>(noiseTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = NoiseFieldsDef.map((item) => {
      return item.name
    })
    console.log(NoiseFieldsDef.length)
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

  static insertDb(bean: NoiseDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, NoiseFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: NoiseDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, NoiseFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<NoiseDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
