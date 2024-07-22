// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'commonTempRiseTestResistance'

/**
 * 数据结构定义
 */
export class CommonTempRiseTestResistanceDef {
  ID: string
  VoltageType: number
  SortIndex: number
  CurrentTime: string
  CurrentHV: number
  CurrentLV: number
  CurrentYV: number
  ResistanceHV: number
  ResistanceLV: number
  ResistanceYV: number
  hvFromDB: boolean
  lv1FromDB: boolean
  lv2FromDB: boolean
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：双低压字段名称
export const CommonTempRiseTestResistanceFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'ID', routine_desc: '温升试验编号', hv_spc_desc: '温升试验编号', dlv_desc: '温升试验编号', key: true },
  { name: 'VoltageType', routine_desc: 'none', hv_spc_desc: '电压类型', dlv_desc: 'none', key: true },
  { name: 'SortIndex', routine_desc: '序号', hv_spc_desc: '序号', dlv_desc: '序号', key: true },
  { name: 'CurrentTime', routine_desc: '采集时间', hv_spc_desc: '采集时间', dlv_desc: '采集时间', key: false },
  { name: 'CurrentHV', routine_desc: '高压电流', hv_spc_desc: '高压电流', dlv_desc: '高压电流', key: false },
  { name: 'ResistanceHV', routine_desc: '高压电阻', hv_spc_desc: '高压电阻', dlv_desc: '高压电阻', key: false },
  { name: 'CurrentLV', routine_desc: '低压电流', hv_spc_desc: '低压电流', dlv_desc: '低压电流1', key: false },
  { name: 'ResistanceLV', routine_desc: '低压电阻', hv_spc_desc: '低压电阻', dlv_desc: '低压电阻1', key: false },
  { name: 'CurrentYV', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压电流2', db_ignore: true },
  { name: 'ResistanceYV', routine_desc: 'none', hv_spc_desc: 'none', dlv_desc: '低压电阻2', db_ignore: true },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class CommonTempRiseTestResistance {
  static dbOp = new CommonBeanDbOp<CommonTempRiseTestResistanceDef>(tableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = CommonTempRiseTestResistanceFieldsDef.map((item) => {
      return item.name
    })
    console.log(CommonTempRiseTestResistanceFieldsDef.length)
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

  static insertDb(bean: CommonTempRiseTestResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    CommonTempRiseTestResistance.dbOp
      .insert(bean, CommonTempRiseTestResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: CommonTempRiseTestResistanceDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    CommonTempRiseTestResistance.dbOp
      .update(bean, CommonTempRiseTestResistanceFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getById(id: string): Promise<CommonTempRiseTestResistanceDef[]> {
    return CommonTempRiseTestResistance.dbOp.query(`ID = "${id}"`)
  }

  static getByWorkflowId(id: string): Promise<CommonTempRiseTestResistanceDef[]> {
    const sql = `select * from commontempriseconfigrecord AS S LEFT JOIN commonTempRiseTestResistance AS T ` +
      `ON S.ID = T.ID where workflow_id = "${id}" AND testing_mode = 2`
    return CommonBeanDbOp.queryBySql(sql)
  }
}
