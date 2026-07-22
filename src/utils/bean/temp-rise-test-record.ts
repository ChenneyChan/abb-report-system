// 新版温升测试数据记录表（动态温度字段）
// 对应数据库表 tempRiseTestRecord，替代老表 commonTempRiseTestRecord
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'tempRiseTestRecord'

/**
 * 数据结构定义（对应 tempRiseTestRecord 表）
 * temperatures 为 JSON 字符串，key 为通道 roleKey，value 为温度值
 */
export class TempRiseTestRecordDef {
  id: number
  test_info_id: string // 关联 commonTempRiseConfigRecord.ID
  workflow_id: string
  timestamp: string
  ua: number
  ub: number
  uc: number
  u3: number
  ia: number
  ib: number
  ic: number
  i3: number
  p3: number
  fu: number
  temperatures: string // JSON: { "WindingA": 23.5, "Core": 30.2, ... }
  outlet_water_temp: number
  inlet_water_temp: number
  ambient_temp_1: number
  ambient_temp_2: number
  outlet_air_temp_1: number
  outlet_air_temp_2: number
  outlet_air_temp_3: number
  outlet_air_temp_4: number
  outlet_air_temp_5: number
  outlet_air_temp_6: number
  outlet_air_temp_7: number
  outlet_air_temp_8: number
  water_flow_rate: number
}

/**
 * 数据库字段映射（用于 update/insert 的 key 判定）
 */
export const TempRiseTestRecordFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'id', routine_desc: '记录ID', hv_spc_desc: '记录ID', dlv_desc: '记录ID', key: true },
  { name: 'test_info_id', routine_desc: '试验批次ID', hv_spc_desc: '试验批次ID', dlv_desc: '试验批次ID', key: false },
  { name: 'workflow_id', routine_desc: '工作令', hv_spc_desc: '工作令', dlv_desc: '工作令', key: false },
  { name: 'timestamp', routine_desc: '时间戳', hv_spc_desc: '时间戳', dlv_desc: '时间戳', key: false },
  { name: 'ua', routine_desc: '电压A', hv_spc_desc: '电压A', dlv_desc: '电压A', key: false },
  { name: 'ub', routine_desc: '电压B', hv_spc_desc: '电压B', dlv_desc: '电压B', key: false },
  { name: 'uc', routine_desc: '电压C', hv_spc_desc: '电压C', dlv_desc: '电压C', key: false },
  { name: 'u3', routine_desc: '电压平均', hv_spc_desc: '电压平均', dlv_desc: '电压平均', key: false },
  { name: 'ia', routine_desc: '电流A', hv_spc_desc: '电流A', dlv_desc: '电流A', key: false },
  { name: 'ib', routine_desc: '电流B', hv_spc_desc: '电流B', dlv_desc: '电流B', key: false },
  { name: 'ic', routine_desc: '电流C', hv_spc_desc: '电流C', dlv_desc: '电流C', key: false },
  { name: 'i3', routine_desc: '电流平均', hv_spc_desc: '电流平均', dlv_desc: '电流平均', key: false },
  { name: 'p3', routine_desc: '总损耗', hv_spc_desc: '总损耗', dlv_desc: '总损耗', key: false },
  { name: 'fu', routine_desc: '频率', hv_spc_desc: '频率', dlv_desc: '频率', key: false },
  { name: 'temperatures', routine_desc: '温度通道', hv_spc_desc: '温度通道', dlv_desc: '温度通道', key: false },
  { name: 'outlet_water_temp', routine_desc: '出水口温度', hv_spc_desc: '出水口温度', dlv_desc: '出水口温度', key: false },
  { name: 'inlet_water_temp', routine_desc: '进水口温度', hv_spc_desc: '进水口温度', dlv_desc: '进水口温度', key: false },
  { name: 'ambient_temp_1', routine_desc: '外循环环境温度1', hv_spc_desc: '外循环环境温度1', dlv_desc: '外循环环境温度1', key: false },
  { name: 'ambient_temp_2', routine_desc: '外循环环境温度2', hv_spc_desc: '外循环环境温度2', dlv_desc: '外循环环境温度2', key: false },
  { name: 'outlet_air_temp_1', routine_desc: '外循环出风口温度1', hv_spc_desc: '外循环出风口温度1', dlv_desc: '外循环出风口温度1', key: false },
  { name: 'outlet_air_temp_2', routine_desc: '外循环出风口温度2', hv_spc_desc: '外循环出风口温度2', dlv_desc: '外循环出风口温度2', key: false },
  { name: 'outlet_air_temp_3', routine_desc: '外循环出风口温度3', hv_spc_desc: '外循环出风口温度3', dlv_desc: '外循环出风口温度3', key: false },
  { name: 'outlet_air_temp_4', routine_desc: '外循环出风口温度4', hv_spc_desc: '外循环出风口温度4', dlv_desc: '外循环出风口温度4', key: false },
  { name: 'outlet_air_temp_5', routine_desc: '外循环出风口温度5', hv_spc_desc: '外循环出风口温度5', dlv_desc: '外循环出风口温度5', key: false },
  { name: 'outlet_air_temp_6', routine_desc: '外循环出风口温度6', hv_spc_desc: '外循环出风口温度6', dlv_desc: '外循环出风口温度6', key: false },
  { name: 'outlet_air_temp_7', routine_desc: '外循环出风口温度7', hv_spc_desc: '外循环出风口温度7', dlv_desc: '外循环出风口温度7', key: false },
  { name: 'outlet_air_temp_8', routine_desc: '外循环出风口温度8', hv_spc_desc: '外循环出风口温度8', dlv_desc: '外循环出风口温度8', key: false },
  { name: 'water_flow_rate', routine_desc: '冷却液流量', hv_spc_desc: '冷却液流量', dlv_desc: '冷却液流量', key: false },
]

/**
 * 新版温升测试记录表操作封装
 */
export class TempRiseTestRecord {
  static dbOp = new CommonBeanDbOp<TempRiseTestRecordDef>(tableName)

  static getByTestInfoId(testInfoId: string): Promise<TempRiseTestRecordDef[]> {
    return this.dbOp.query(`test_info_id = "${testInfoId}"`)
  }

  static getByWorkflowId(workflowId: string): Promise<TempRiseTestRecordDef[]> {
    return this.dbOp.query(`workflow_id = "${workflowId}"`)
  }

  // 判断该试验批次的数据是否在新表（用于新老数据库检测）
  static async hasDataForTestInfoId(testInfoId: string): Promise<boolean> {
    try {
      const count = await this.dbOp.count(`WHERE test_info_id = "${testInfoId}"`)
      return count > 0
    } catch (e) {
      return false
    }
  }

  static updateDb(bean: TempRiseTestRecordDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, TempRiseTestRecordFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static removeById(id: number): Promise<OkPacket> {
    return this.dbOp.remove(`id = ${id}`)
  }
}
