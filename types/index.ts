import { DCResistanceDef } from '@renderer/utils/bean/d-c-resistance'
import { InsulationDef } from '@renderer/utils/bean/insulation'
import { InductionDef } from '@renderer/utils/bean/induction'
import { LoadDef } from '@renderer/utils/bean/load'
import { NoLoadDef } from '@renderer/utils/bean/no-load'
import { PartialDischargeDef } from '@renderer/utils/bean/partial-discharge'
import { PressureDef } from '@renderer/utils/bean/pressure'
import { VoltageRatioDef } from '@renderer/utils/bean/voltage-ratio'
import { WorkflowDef } from '@renderer/types'
import { NoiseDef } from '@renderer/utils/bean/noise'
import { CommonTempRiseConfigDef } from '@renderer/utils/bean/common-temp-rise-config'
import { CommonTempRiseTestRecordDef } from '@renderer/utils/bean/common-temp-rise-record'
import { TempRiseCoolResistanceDef } from '@renderer/utils/bean/temp-rise-cool-resistance'
import { CommonTempRiseTestResistanceDef } from '@renderer/utils/bean/common-temp-rise-resistance'
import { TempRiseCommonInfoDef } from '@renderer/utils/bean/temp-rise-common-info'
import { TempRiseTestRecordDef } from '@renderer/utils/bean/temp-rise-test-record'
import { ChannelDef } from '@renderer/utils/bean/temp-rise-channel-definition'

export interface ReportEventData {
  template: string
  values: any
  outfile: string
}

export interface ReportEventResult {
  success: boolean
}

export interface ConfigDatabaseDef {
  host: string
  port: number
  user: string
  password: string
  database: string
}

export interface ConfigDef {
  database: ConfigDatabaseDef
  workflowCountPerPage: number // 记录每页显示的工作令条目数
}

export interface PreviewData {
  fieldName: string
  fieldValue: string | number
  standardValue: string | number
  deviation: string | number
  conclusion: boolean
  showOnlyDlv?: boolean
}

export class TestingReports {
  workflow?: WorkflowDef
  dcResistance?: DCResistanceDef
  insulation?: InsulationDef
  induction?: InductionDef
  load?: LoadDef
  noLoad?: NoLoadDef
  partialDischarge?: PartialDischargeDef
  pressure?: PressureDef
  voltageRatio?: VoltageRatioDef
  noise?: NoiseDef
  extend?: {
    value1?: number
    value2?: number
  }
}

export interface FaltalRecord {
  ID: string
  Type: string
  No: string
  Date: string
  FatalMark: string
}

export interface SoundReport {
  workflow: WorkflowDef
  noise: NoiseDef
}

export interface CommTempRiseReport {
  workflow: WorkflowDef
  currentTempRisePowerConfig: CommonTempRiseConfigDef
  currentTempRiseCommonInfo: TempRiseCommonInfoDef
  sanraozuNoEqualLowPowerCommonInfo: TempRiseCommonInfoDef
  currentTempRiseResistanceConfig: CommonTempRiseConfigDef
  tempRiseResistanceTestConfigs: CommonTempRiseConfigDef[]
  // 老库批次的温升过程数据（老表固定列结构），当前打印端仅支持此结构
  tempRiseResistanceTestRecords: CommonTempRiseTestRecordDef[]
  tempRiseTestResistances: CommonTempRiseTestResistanceDef[]
  coolResistance: TempRiseCoolResistanceDef
  resistanceStartTime: string
  // 新库批次的温升过程数据（tempRiseTestRecord 原始结构，temperatures 为 JSON 字符串）。
  // 打印端尚未支持，待打印程序增加新数据格式支持后消费：按 test_info_id 关联 config 取
  // cooling_mode，再按 cooling_mode 查 tempRiseChannelDefs 取通道定义，解析 temperatures JSON。
  tempRiseTestRecordsNew?: TempRiseTestRecordDef[]
  // 按冷却方式分组的温度通道定义，供打印端解析新库 temperatures JSON 的 key
  tempRiseChannelDefs?: { cooling_mode: string; defs: ChannelDef[] }[]
}
