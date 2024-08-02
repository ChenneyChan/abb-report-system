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
  tempRiseResistanceTestRecords: CommonTempRiseTestRecordDef[]
  tempRiseTestResistances: CommonTempRiseTestResistanceDef[]
  coolResistance: TempRiseCoolResistanceDef
  resistanceStartTime: string
}