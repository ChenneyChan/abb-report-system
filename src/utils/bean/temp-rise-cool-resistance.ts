// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const loadTableName = 'tempRiseCoolResistance'

/**
 * 数据结构定义
 */
export class TempRiseCoolResistanceDef {
  workflow_id: string
  testing_status: string
  testing_index: number
  cooling_mode: string
  highVoltageResistance1: number = null
  lowVoltageResistance11: number = null
  lowVoltageResistance12: number = null
  highVoltageResistance2: number = null
  lowVoltageResistance21: number = null
  lowVoltageResistance22: number = null
  highVoltageCurrent: number = null
  lowVoltageCurrent1: number = null
  lowVoltageCurrent2: number = null
  temperature: number = null
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const TempRiseCoolResistanceFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: true },
  { name: 'testing_status', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: true },
  { name: 'testing_index', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: true },
  { name: 'cooling_mode', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: 'none', key: true },
  { name: 'highVoltageResistance1', routine_desc: '第一次高压电阻(Ω)', hv_spc_desc: '第一次高压电阻(Ω)', dlv_desc: '第一次高压电阻(Ω)', key: false },
  { name: 'lowVoltageResistance11', routine_desc: '第一次低压电阻1(Ω)', hv_spc_desc: '第一次低压电阻1(Ω)', dlv_desc: '第一次低压电阻1(Ω)', key: false },
  { name: 'lowVoltageResistance12', routine_desc: '第一次低压电阻2(Ω)', hv_spc_desc: '第一次低压电阻2(Ω)', dlv_desc: '第一次低压电阻2(Ω)', key: false },
  { name: 'highVoltageResistance2', routine_desc: '第二次高压电阻(Ω)', hv_spc_desc: '第二次高压电阻(Ω)', dlv_desc: '第二次高压电阻(Ω)', key: false },
  { name: 'lowVoltageResistance21', routine_desc: '第二次低压电阻1(Ω)', hv_spc_desc: '第二次低压电阻1(Ω)', dlv_desc: '第二次低压电阻1(Ω)', key: false },
  { name: 'lowVoltageResistance22', routine_desc: '第二次低压电阻2(Ω)', hv_spc_desc: '第二次低压电阻2(Ω)', dlv_desc: '第二次低压电阻2(Ω)', key: false },
  { name: 'highVoltageCurrent', routine_desc: '高压电阻电流(A)', hv_spc_desc: '高压电阻电流(A)', dlv_desc: '高压电阻电流(A)', key: false },
  { name: 'lowVoltageCurrent1', routine_desc: '低压电阻电流1(A)', hv_spc_desc: '低压电阻电流1(A)', dlv_desc: '低压电阻电流1(A)', key: false },
  { name: 'lowVoltageCurrent2', routine_desc: '低压电阻电流2(A)', hv_spc_desc: '低压电阻电流2(A)', dlv_desc: '低压电阻电流2(A)', key: false },
  { name: 'temperature', routine_desc: '试验温度(℃)', hv_spc_desc: '试验温度(℃)', dlv_desc: '试验温度(℃)', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class TempRiseCoolResistance {
  static dbOp = new CommonBeanDbOp<TempRiseCoolResistanceDef>(loadTableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = TempRiseCoolResistanceFieldsDef.map((item) => {
      return item.name
    })
    console.log(TempRiseCoolResistanceFieldsDef.length)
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

  static insertDb(bean: TempRiseCoolResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, TempRiseCoolResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: TempRiseCoolResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, TempRiseCoolResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<TempRiseCoolResistanceDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }

  static getByKey(id: string, testing_index: number, testing_status: string, cooling_mode: string): Promise<TempRiseCoolResistanceDef[]> {
    return this.dbOp.query(`workflow_id = "${id}" AND testing_index = ${testing_index} AND testing_status = "${testing_status}" AND cooling_mode = "${cooling_mode}"`)
  }
}
