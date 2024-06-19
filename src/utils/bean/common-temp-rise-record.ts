// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'commonTempRiseTestRecord'

/**
 * 数据结构定义
 */
export class CommonTempRiseTestRecordDef {
  id: string
  Timestamp: string
  ua: number
  ub: number
  uc: number
  u3: number
  ia: number
  ib: number
  ic: number
  i3: number
  p3: number
  AmbientATemperature: number
  AmbientBTemperature: number
  AmbientCTemperature: number
  AmbientDTemperature: number
  WindingATemperature: number
  WindingBTemperature: number
  WindingCTemperature: number
  CoreTemperature: number
  workflow_id: string
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const CommonTempRiseTestRecordFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'ID', routine_desc: '温升试验编号', hv_spc_desc: '温升试验编号', dlv_desc: '温升试验编号', key: true },
  { name: 'Timestamp', routine_desc: '时间戳', hv_spc_desc: '时间戳', dlv_desc: '时间戳', key: true },
  { name: 'ua', routine_desc: '电压A', hv_spc_desc: '电压A', dlv_desc: '电压A', key: false },
  { name: 'ub', routine_desc: '电压B', hv_spc_desc: '电压B', dlv_desc: '电压B', key: false },
  { name: 'uc', routine_desc: '电压C', hv_spc_desc: '电压C', dlv_desc: '电压C', key: false },
  { name: 'u3', routine_desc: '电压平均', hv_spc_desc: '电压平均', dlv_desc: '电压平均', key: false },

  { name: 'ia', routine_desc: '电流A', hv_spc_desc: '电流A', dlv_desc: '电流A', key: false },
  { name: 'ib', routine_desc: '电流B', hv_spc_desc: '电流B', dlv_desc: '电流B', key: false },
  { name: 'ic', routine_desc: '电流C', hv_spc_desc: '电流C', dlv_desc: '电流C', key: false },
  { name: 'i3', routine_desc: '电流平均', hv_spc_desc: '电流平均', dlv_desc: '电压流均', key: false },
  { name: 'p3', routine_desc: '总损耗', hv_spc_desc: '总损耗', dlv_desc: '总损耗', key: false },

  { name: 'WindingATemperature', routine_desc: '绕组温度A', hv_spc_desc: '绕组温度A', dlv_desc: '绕组温度A', key: false },
  { name: 'WindingBTemperature', routine_desc: '绕组温度B', hv_spc_desc: '绕组温度B', dlv_desc: '绕组温度B', key: false },
  { name: 'WindingCTemperature', routine_desc: '绕组温度C', hv_spc_desc: '绕组温度C', dlv_desc: '绕组温度C', key: false },
  { name: 'CoreTemperature', routine_desc: '铁心温度', hv_spc_desc: '铁心温度', dlv_desc: '铁心温度', key: false },
  { name: 'AmbientATemperature', routine_desc: '环境温度A', hv_spc_desc: '环境温度A', dlv_desc: '环境温度A', key: false },
  { name: 'AmbientBTemperature', routine_desc: '环境温度B', hv_spc_desc: '环境温度B', dlv_desc: '环境温度B', key: false },
  { name: 'AmbientCTemperature', routine_desc: '环境温度C', hv_spc_desc: '环境温度C', dlv_desc: '环境温度C', key: false },
  { name: 'AmbientDTemperature', routine_desc: '环境温度D', hv_spc_desc: '环境温度D', dlv_desc: '环境温度D', key: false },
  { name: 'workflow_id', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class CommonTempRiseTestRecord {
  static dbOp = new CommonBeanDbOp<CommonTempRiseTestRecordDef>(tableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = CommonTempRiseTestRecordFieldsDef.map((item) => {
      return item.name
    })
    console.log(CommonTempRiseTestRecordFieldsDef.length)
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

  static insertDb(bean: CommonTempRiseTestRecordDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, CommonTempRiseTestRecordFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: CommonTempRiseTestRecordDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, CommonTempRiseTestRecordFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getById(id: string): Promise<CommonTempRiseTestRecordDef[]> {
    return this.dbOp.query(`ID = "${id}"`)
  }

  static getByWorkflowId(id: string): Promise<CommonTempRiseTestRecordDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }
}
