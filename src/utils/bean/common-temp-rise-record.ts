// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'commonTempRiseTestRecord'

/**
 * 数据结构定义
 */
export class CommonTempRiseTestRecordDef {
  ID: string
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
  fu: number
  AmbientATemperature: number
  AmbientBTemperature: number
  AmbientCTemperature: number
  AmbientDTemperature: number
  WindingATemperature: number
  WindingBTemperature: number
  WindingCTemperature: number
  CoreTemperature: number
  Outlet1: number
  Outlet2: number
  Outlet3: number
  Outlet4: number
  Outlet5: number
  Outlet6: number
  Inlet1: number
  Inlet2: number
  Inlet3: number
  TopTemperature: number
  OutletWaterTemperature: number
  InletWaterTemperature: number
  AmbientTemperature1: number
  AmbientTemperature2: number
  OutletAirTemperature1: number
  OutletAirTemperature2: number
  OutletAirTemperature3: number
  OutletAirTemperature4: number
  OutletAirTemperature5: number
  OutletAirTemperature6: number
  OutletAirTemperature7: number
  OutletAirTemperature8: number
  WaterFlowRate: number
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
  { name: 'fu', routine_desc: '频率', hv_spc_desc: '频率', dlv_desc: '频率', key: false },

  { name: 'WindingATemperature', routine_desc: '绕组温度A', hv_spc_desc: '绕组温度A', dlv_desc: '绕组温度A', key: false },
  { name: 'WindingBTemperature', routine_desc: '绕组温度B', hv_spc_desc: '绕组温度B', dlv_desc: '绕组温度B', key: false },
  { name: 'WindingCTemperature', routine_desc: '绕组温度C', hv_spc_desc: '绕组温度C', dlv_desc: '绕组温度C', key: false },
  { name: 'CoreTemperature', routine_desc: '铁心温度', hv_spc_desc: '铁心温度', dlv_desc: '铁心温度', key: false },
  { name: 'AmbientATemperature', routine_desc: '环境温度A', hv_spc_desc: '环境温度A', dlv_desc: '环境温度A', key: false },
  { name: 'AmbientBTemperature', routine_desc: '环境温度B', hv_spc_desc: '环境温度B', dlv_desc: '环境温度B', key: false },
  { name: 'AmbientCTemperature', routine_desc: '环境温度C', hv_spc_desc: '环境温度C', dlv_desc: '环境温度C', key: false },
  { name: 'AmbientDTemperature', routine_desc: '环境温度D', hv_spc_desc: '环境温度D', dlv_desc: '环境温度D', key: false },

  { name: 'Outlet1', routine_desc: '罩壳出风口温度1', hv_spc_desc: '罩壳出风口温度1', dlv_desc: '罩壳出风口温度1', key: false },
  { name: 'Outlet2', routine_desc: '罩壳出风口温度2', hv_spc_desc: '罩壳出风口温度2', dlv_desc: '罩壳出风口温度2', key: false },
  { name: 'Outlet3', routine_desc: '罩壳出风口温度3', hv_spc_desc: '罩壳出风口温度3', dlv_desc: '罩壳出风口温度3', key: false },
  { name: 'Outlet4', routine_desc: '罩壳出风口温度4', hv_spc_desc: '罩壳出风口温度4', dlv_desc: '罩壳出风口温度4', key: false },
  { name: 'Outlet5', routine_desc: '罩壳出风口温度5', hv_spc_desc: '罩壳出风口温度5', dlv_desc: '罩壳出风口温度5', key: false },
  { name: 'Outlet6', routine_desc: '罩壳出风口温度6', hv_spc_desc: '罩壳出风口温度6', dlv_desc: '罩壳出风口温度6', key: false },
  { name: 'Inlet1', routine_desc: '罩壳进风口温度1', hv_spc_desc: '罩壳进风口温度1', dlv_desc: '罩壳进风口温度1', key: false },
  { name: 'Inlet2', routine_desc: '罩壳进风口温度2', hv_spc_desc: '罩壳进风口温度2', dlv_desc: '罩壳进风口温度2', key: false },
  { name: 'Inlet3', routine_desc: '罩壳进风口温度3', hv_spc_desc: '罩壳进风口温度3', dlv_desc: '罩壳进风口温度3', key: false },
  { name: 'TopTemperature', routine_desc: '罩壳顶部温度', hv_spc_desc: '罩壳顶部温度', dlv_desc: '罩壳顶部温度', key: false },
  { name: 'OutletWaterTemperature', routine_desc: '出水口温度', hv_spc_desc: '出水口温度', dlv_desc: '出水口温度', key: false },
  { name: 'InletWaterTemperature', routine_desc: '进水口温度', hv_spc_desc: '进水口温度', dlv_desc: '进水口温度', key: false },
  { name: 'AmbientTemperature1', routine_desc: '外循环环境温度1', hv_spc_desc: '外循环环境温度1', dlv_desc: '外循环环境温度1', key: false },
  { name: 'AmbientTemperature2', routine_desc: '外循环环境温度2', hv_spc_desc: '外循环环境温度2', dlv_desc: '外循环环境温度2', key: false },
  { name: 'OutletAirTemperature1', routine_desc: '外循环出风口温度1', hv_spc_desc: '外循环出风口温度1', dlv_desc: '外循环出风口温度1', key: false },
  { name: 'OutletAirTemperature2', routine_desc: '外循环出风口温度2', hv_spc_desc: '外循环出风口温度2', dlv_desc: '外循环出风口温度2', key: false },
  { name: 'OutletAirTemperature3', routine_desc: '外循环出风口温度3', hv_spc_desc: '外循环出风口温度3', dlv_desc: '外循环出风口温度3', key: false },
  { name: 'OutletAirTemperature4', routine_desc: '外循环出风口温度4', hv_spc_desc: '外循环出风口温度4', dlv_desc: '外循环出风口温度4', key: false },
  { name: 'OutletAirTemperature5', routine_desc: '外循环出风口温度5', hv_spc_desc: '外循环出风口温度5', dlv_desc: '外循环出风口温度5', key: false },
  { name: 'OutletAirTemperature6', routine_desc: '外循环出风口温度6', hv_spc_desc: '外循环出风口温度6', dlv_desc: '外循环出风口温度6', key: false },
  { name: 'OutletAirTemperature7', routine_desc: '外循环出风口温度7', hv_spc_desc: '外循环出风口温度7', dlv_desc: '外循环出风口温度7', key: false },
  { name: 'OutletAirTemperature8', routine_desc: '外循环出风口温度8', hv_spc_desc: '外循环出风口温度8', dlv_desc: '外循环出风口温度8', key: false },
  { name: 'WaterFlowRate', routine_desc: '冷却液流量', hv_spc_desc: '冷却液流量', dlv_desc: '冷却液流量', key: false },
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
