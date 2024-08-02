// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const loadTableName = 'voltageCurrentRecord'

/**
 * 数据结构定义
 */
export class VoltageCurrentDef {
  workflow_id: string
  load_type: string
  tapping_position: string
  temperature?: number
  uab?: number
  ubc?: number
  uca?: number
  uabc?: number
  puab?: number
  pubc?: number
  puca?: number
  puabc?: number
  ia?: number
  ib?: number
  ic?: number
  iabc?: number
  p1?: number
  p2?: number
  p3?: number
  p?: number
  fu?: number
  induction_time?: number
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const VoltageCurrentFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'load_type', routine_desc: '空负载类型', hv_spc_desc: '空负载类型', dlv_desc: '空负载类型', key: true },
  { name: 'tapping_position', routine_desc: '试验类型', hv_spc_desc: '试验类型', dlv_desc: '试验类型', key: true },
  { name: 'temperature', routine_desc: '试验时温度(℃)', hv_spc_desc: '试验时温度(℃)', dlv_desc: '试验时温度(℃)', key: false },
  { name: 'uab', routine_desc: 'AB相间电压有效值(V)', hv_spc_desc: 'AB相间电压有效值(V)', dlv_desc: 'AB相间电压有效值(V)', key: false },
  { name: 'ubc', routine_desc: 'BC相间电压有效值(V)', hv_spc_desc: 'BC相间电压有效值(V)', dlv_desc: 'BC相间电压有效值(V)', key: false },
  { name: 'uca', routine_desc: 'CA相间电压有效值(V)', hv_spc_desc: 'CA相间电压有效值(V)', dlv_desc: 'CA相间电压有效值(V)', key: false },
  { name: 'uabc', routine_desc: '三相平均电压有效值(V)', hv_spc_desc: '三相平均电压有效值(V)', dlv_desc: '三相平均电压有效值(V)', key: false },
  { name: 'puab', routine_desc: 'AB相间电压平均值(V)', hv_spc_desc: 'AB相间电压平均值(V)', dlv_desc: 'AB相间电压平均值(V)', key: false },
  { name: 'pubc', routine_desc: 'BC相间电压平均值(V)', hv_spc_desc: 'BC相间电压平均值(V)', dlv_desc: 'BC相间电压平均值(V)', key: false },
  { name: 'puca', routine_desc: 'CA相间电压平均值(V)', hv_spc_desc: 'CA相间电压平均值(V)', dlv_desc: 'CA相间电压平均值(V)', key: false },
  { name: 'puabc', routine_desc: '三相平均电压平均值(V)', hv_spc_desc: '三相平均电压平均值(V)', dlv_desc: '三相平均电压平均值(V)', key: false },
  { name: 'ia', routine_desc: 'A相电流(A)', hv_spc_desc: 'A相电流(A)', dlv_desc: 'A相电流(A)', key: false },
  { name: 'ib', routine_desc: 'B相电流(A)', hv_spc_desc: 'B相电流(A)', dlv_desc: 'B相电流(A)', key: false },
  { name: 'ic', routine_desc: 'C相电流(A)', hv_spc_desc: 'C相电流(A)', dlv_desc: 'C相电流(A)', key: false },
  { name: 'iabc', routine_desc: '三相平均电流(A)', hv_spc_desc: '三相平均电流(A)', dlv_desc: '三相平均电流(A)', key: false },
  { name: 'pa', routine_desc: 'A相损耗(P)', hv_spc_desc: 'A相损耗(P)', dlv_desc: 'A相损耗(P)', key: false },
  { name: 'pb', routine_desc: 'B相损耗(P)', hv_spc_desc: 'B相损耗(P)', dlv_desc: 'B相损耗(P)', key: false },
  { name: 'pc', routine_desc: 'C相损耗(P)', hv_spc_desc: 'C相损耗(P)', dlv_desc: 'C相损耗(P)', key: false },
  { name: 'p', routine_desc: '三相总损耗(P)', hv_spc_desc: '三相总损耗(P)', dlv_desc: '三相总损耗(P)', key: false },
  { name: 'fu', routine_desc: '频率(Hz)', hv_spc_desc: '频率(Hz)', dlv_desc: '频率(Hz)', key: false },
  { name: 'induction_time', routine_desc: '感应时间(秒)', hv_spc_desc: '感应时间(秒)', dlv_desc: '感应时间(秒)', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class VoltageCurrent {
  static dbOp = new CommonBeanDbOp<VoltageCurrentDef>(loadTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = VoltageCurrentFieldsDef.map((item) => {
      return item.name
    })
    console.log(VoltageCurrentFieldsDef.length)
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

  static insertDb(bean: VoltageCurrentDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')
    this.dbOp
      .insert(bean, VoltageCurrentFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: VoltageCurrentDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, VoltageCurrentFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<VoltageCurrentDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }

  static getByWorkflowIdAndType(id: string, loadType: string): Promise<VoltageCurrentDef[]> {
    return this.dbOp.query(`workflow_id = "${id}" AND load_type = "${loadType}"`)
  }
}
