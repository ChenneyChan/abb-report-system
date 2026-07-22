// 负载实验
import { ExperimentDataFieldDef } from '@renderer/types'
import { MysqlError, OkPacket } from 'mysql'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'tempRiseCommonInfo'


/**
 * 
 * 
 * CREATE TABLE IF NOT EXISTS `tempRiseCommonInfo` (
  `workflow_id` VARCHAR(16) NOT NULL,
  `SortIndex` INT NOT NULL,
  `CoolingMode` VARCHAR(16) NOT NULL,
  `TempRiseTestingVoltage` FLOAT COMMENT '温升试验电压',
  `TempRiseTestingCurrent` FLOAT COMMENT '温升试验电流',
  `TempRiseHVCorrectionFactor` FLOAT COMMENT '高压温升校正系数',
  `TempRiseLVCorrectionFactor` FLOAT COMMENT '低压温升校正系数',
  `TempRiseRelativeTo` VARCHAR(16) COMMENT '温升相对于',
  PRIMARY KEY (`workflow_id`, `SortIndex`, `CoolingMode`),
  FOREIGN KEY (`workflow_id`) REFERENCES `workflow`(`id`) on update cascade on delete cascade
)ENGINE=InnoDB DEFAULT CHARSET=utf8;
 */

/**
 * 数据结构定义
 */
export class TempRiseCommonInfoDef {
  workflow_id: string
  TestingPhase: string
  TestIndex: number
  CoolingMode: string
  TempRiseTestingVoltage: number // 试验电压
  TempRiseTestingCurrent: number // 试验电流
  TempRiseHVCorrectionFactor: number // 高压校正系数
  TempRiseLVCorrectionFactor: number // 低压校正系数
  TempRiseRelativeTo: string // 相对于
  CoolingEquipment: number // 水冷设备，0-80kw 1-200kw
}

/**
 * 数据库字段映射
 */
// routine_desc：常规字段名称，hv_spc_desc：高压串并联字段名称，dlv_desc：三绕组字段名称
export const TempRiseCommonInfoFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'workflow_id', routine_desc: '工作令编号', hv_spc_desc: '工作令编号', dlv_desc: '工作令编号', key: true },
  { name: 'TestingPhase', routine_desc: '试验阶段', hv_spc_desc: '试验阶段', dlv_desc: '试验阶段', key: true },
  { name: 'TestIndex', routine_desc: '试验次数', hv_spc_desc: '试验次数', dlv_desc: '试验次数', key: true },
  { name: 'CoolingMode', routine_desc: '冷却方式', hv_spc_desc: '冷却方式', dlv_desc: '冷却方式', key: true },
  { name: 'TempRiseTestingVoltage', routine_desc: '试验电压', hv_spc_desc: '试验电压', dlv_desc: '试验电压', key: false },
  { name: 'TempRiseTestingCurrent', routine_desc: '试验电流', hv_spc_desc: '试验电流', dlv_desc: '试验电流', key: false },
  { name: 'TempRiseHVCorrectionFactor', routine_desc: '高压校正系数', hv_spc_desc: '高压校正系数', dlv_desc: '高压校正系数', key: false },
  { name: 'TempRiseLVCorrectionFactor', routine_desc: '低压校正系数', hv_spc_desc: '低压校正系数', dlv_desc: '低压校正系数', key: false },
  { name: 'TempRiseRelativeTo', routine_desc: '相对于', hv_spc_desc: '相对于', dlv_desc: '相对于', key: false },
  { name: 'CoolingEquipment', routine_desc: '水冷设备', hv_spc_desc: '水冷设备', dlv_desc: '水冷设备', key: false },
]

/**
 * 将数据结构封装成类，实现数据库操作封装
 */
export class TempRiseCommonInfo {
  static dbOp = new CommonBeanDbOp<TempRiseCommonInfoDef>(tableName)
  constructor() {
    // 检查是否有重名字段
    const names: string[] = TempRiseCommonInfoFieldsDef.map((item) => {
      return item.name
    })
    console.log(TempRiseCommonInfoFieldsDef.length)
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

  static insertDb(bean: TempRiseCommonInfoDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    console.log('try insert to db')

    this.dbOp
      .insert(bean, TempRiseCommonInfoFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static updateDb(bean: TempRiseCommonInfoDef, callback: (err: MysqlError | null, result?: OkPacket) => void) {
    this.dbOp
      .update(bean, TempRiseCommonInfoFieldsDef)
      .then((result) => callback(null, result))
      .catch((error) => callback(error))
  }

  static getByWorkflowId(id: string): Promise<TempRiseCommonInfoDef[]> {
    return this.dbOp.query(`workflow_id = "${id}"`)
  }

  static getByKey(workflow_id: string, testing_phase: string, testing_index: number, cooling_mode: string): Promise<TempRiseCommonInfoDef[]> {
    return this.dbOp.query(`workflow_id = "${workflow_id}" AND TestingPhase = "${testing_phase}" AND TestIndex = ${testing_index} AND CoolingMode = "${cooling_mode}"`)
  }
}
