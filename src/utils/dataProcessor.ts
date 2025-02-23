import { WorkflowDef } from '@renderer/types'
import { Insulation, InsulationDef } from './bean/insulation'
import { Pressure, PressureDef } from './bean/pressure'
import { getLogger } from './logger'
import { TestingReports } from '../../types'
import { DCResistanceDef } from '@renderer/utils/bean/d-c-resistance'
import { VoltageRatioDef } from '@renderer/utils/bean/voltage-ratio'
import { LoadDef } from '@renderer/utils/bean/load'
import { NoLoadDef } from '@renderer/utils/bean/no-load'
import { InductionDef } from '@renderer/utils/bean/induction'
import { PartialDischargeDef } from '@renderer/utils/bean/partial-discharge'
import { floatFormat, getNumber, processIgnoreError, valueOfKey } from '@renderer/utils/index'
import { NoiseDef } from './bean/noise'
import { VoltageRatioNewDef } from './bean/voltage-ratio-new'
import { VoltageCurrentDef } from './bean/voltage-current'
import { DCResistanceNewDef } from './bean/d-c-resistance-new'

const logger = getLogger('data-processor')

export function calculatePressureStandard(insulationLevel: string) {
  if (insulationLevel === null || insulationLevel.length === 0) {
    return null
  }
  const values = insulationLevel.split('/')
  if (values.length < 2) {
    return null
  }

  const hv = values[0].substring(values[0].indexOf('AC') + 2)
  const lv = values[1].substring(values[1].indexOf('AC') + 2)
  const lv2 = values.length >= 3 ? values[2].substring(values[1].indexOf('AC') + 2) : null
  return { hv, lv, lv2 }
}

function calculatePressure(workflow: WorkflowDef): PressureDef {
  const standard = calculatePressureStandard(workflow.InsulationLevel)
  if (standard === null) {
    return null
  }
  const pressure = new PressureDef()
  console.log(standard.hv, standard.lv)

  pressure.nyhl = standard.hv
  pressure.nylh = standard.lv
  pressure.nylh2 = standard.lv2
  pressure.nylh_combine = pressure.nylh + ' / ' + pressure.nylh2
  pressure.workflow_id = workflow.ID
  return pressure
}

function calculateInsulation(workflow: WorkflowDef): InsulationDef {
  const insulation = new InsulationDef()
  insulation.workflow_id = workflow.ID
  insulation.jyhl = '2000'
  insulation.jylh = '2000'
  insulation.jylh2 = '2000'
  insulation.jyxq = '2000'
  insulation.jytx = '200'
  insulation.jysydy = '2.5'

  return insulation
}

export async function generateDefaultTestingTable(workflow: WorkflowDef) {
  const pressure = calculatePressure(workflow)
  if (pressure != null) {
    Pressure.insertDb(pressure, (err) => {
      if (err) {
        logger.error(err.message)
      }
    })
  }

  const insulation = calculateInsulation(workflow)
  Insulation.insertDb(insulation, (err) => {
    if (err) {
      logger.error(err.message)
    }
  })
}

function calculateResistanceNoBalance(object: any, key1: string, key2: string, key3: string): number | null {
  let v1: number, v2: number, v3: number
  try {
    const s1 = valueOfKey(object, key1) as number
    const s2 = valueOfKey(object, key2) as number
    const s3 = valueOfKey(object, key3) as number
    if (s1 == null || s2 == null || s3 == null) return null
    v1 = s1
    v2 = s2
    v3 = s3
  } catch {
    return null
  }
  if (isNaN(v1) || isNaN(v2) || isNaN(v3)) {
    return null
  }
  const values = [v1, v2, v3]
  let value = Math.max(...values) - Math.min(...values)
  value = value / ((v1 + v2 + v3) / 3)
  value = value * 100
  return value
}

function getValueByMaterial(material: string): number {
  if (material === 'Cu') return 235
  else if (material === 'Al') return 225
  throw new Error('invalid material')
}

function getMiddleResistance(dcResistance: DCResistanceDef, workflow: WorkflowDef): number[] {
  if (dcResistance == null || workflow == null || workflow.TappingVoltages == null) {
    return null
  }
  const splitVoltages = workflow.TappingVoltages.split(' ')
  if (splitVoltages.length != 9) {
    return null
  }
  const voltages = splitVoltages.filter((v) => v !== 'NULL')
  let i = 1
  for (const voltage of voltages) {
    i++
    if (getNumber(voltage.trim()) == workflow.RatedVoltageHv) {
      const pose = i
      const values = [] as number[]
      values.push(parseFloat(dcResistance['rab' + pose]))
      values.push(parseFloat(dcResistance['rbc' + pose]))
      values.push(parseFloat(dcResistance['rca' + pose]))
      return values
    }
  }
  return null
}

function assignDCResistance(dcResistance: DCResistanceDef, workflow: WorkflowDef) {
  if (dcResistance == null) {
    return
  }
  // 标准值
  dcResistance.lsnbr = '2%'
  dcResistance.psnbr = '4%'

  // 高压线电阻不平衡差
  const bbhchs = []
  for (let i = 1; i <= 9; i++) {
    const k1 = 'rab' + i
    const k2 = 'rbc' + i
    const k3 = 'rca' + i
    const value = calculateResistanceNoBalance(dcResistance, k1, k2, k3)
    if (value) bbhchs.push(value)
  }
  if (bbhchs.length > 0) {
    dcResistance.bbhch = Math.max(...bbhchs)
  }

  // 低压线电阻不平衡差
  const bbhcl = calculateResistanceNoBalance(dcResistance, 'rab', 'rbc', 'rca')
  dcResistance.bbhcl = bbhcl

  /**
   * 低压相电阻不平衡差
   * ao的计算（DYCZ+75）/（DYCZ+RWD）*Rao-JGRao
   * bo的计算（DYCZ+75）/（DYCZ+RWD）*Rbo-JGRbo
   * co的计算（DYCZ+75）/（DYCZ+RWD）*Rco-JGRco
   * Cu-235、Al-225，RWD是温度
   */
  processIgnoreError(() => {
    const dycz = getValueByMaterial(workflow.LVMaterial)
    const baseValue = (dycz + 75) / (dycz + dcResistance.rwd)
    const ao = baseValue * dcResistance.rao_dup - workflow.ResistanceAO
    const bo = baseValue * dcResistance.rbo_dup - workflow.ResistanceBO
    const co = baseValue * dcResistance.rco_dup - workflow.ResistanceCO
    const obj = { ao, bo, co }
    const bbhcl1 = calculateResistanceNoBalance(obj, 'ao', 'bo', 'co')
    dcResistance.bbhcl1 = bbhcl1
  })
}
function assignVoltageRatio(voltageRatio: VoltageRatioDef, workflow: WorkflowDef) {
  if (voltageRatio == null || workflow == null) {
    return
  }
  try {
    let range = 0.5
    // viewData.standardValue = '±0.5'
    const v = getNumber(workflow.ImpedanceS) * 0.1
    if (v < 0.5) {
      // viewData.standardValue = '±' + v
      range = v
    }
    voltageRatio.standard = v

    // WCA1-9 WCB1-9 WCC1-9
    const keys = []
    for (let i = 1; i <= 9; i++) {
      keys.push('wca' + i)
      keys.push('wcb' + i)
      keys.push('wcc' + i)
    }
    let maxValue = 0
    for (const key of keys) {
      const v = valueOfKey(voltageRatio, key)
      if (v && v != '') {
        const vv = parseFloat(v)
        if (Math.abs(vv) > Math.abs(maxValue)) maxValue = vv
      }
    }
    voltageRatio.maxv = maxValue
    voltageRatio.conclusion = Math.abs(maxValue) <= range
  } catch (err) {
    logger.error(err)
  }
}
function assignLoad(load: LoadDef, dcResistance: DCResistanceDef, workflow: WorkflowDef) {
  if (load == null) {
    return
  }
  const ckwd = getNumber(workflow.RefTemperature)
  load.ckwd = floatFormat(ckwd, 2)

  load.zkbz = workflow.ImpedanceS
  load.zkbz1 = workflow.ImpedanceYS
  load.fsbz = ckwd === 75 ? workflow.LoadLosses75S : workflow.LoadLosses145S
  if (dcResistance != null) load.fzwd = dcResistance.rwd

  /**
   * 电阻损耗
   * FPR=(RAB3+RBC3+RCA3)*1.5*HA^2*(GYCZ+FZWD)/(GYCZ+RWD)+(Rab+Rbc+Rca)*1.5*LA^2*(DYCZ+FZWD)/(DYCZ+RWD)
   *
   * 容量1下的电阻损耗
   * FPR1=(RAB3+RBC3+RCA3)*1.5*(1000*RL1/HV/SQRT(3))^2*(GYCZ+FZWD)/(GYCZ+RWD)+(Rab+Rbc+Rca)*1.5*LA^2*(DYCZ+FZWD)/(DYCZ+RWD)
   *
   * 容量2下的电阻损耗
   * FPR2=(RAB3+RBC3+RCA3)*1.5*(1000*RL2/HV/SQRT(3))^2*(GYCZ+FZWD)/(GYCZ+RWD)+(Rab2+Rbc2+Rca2)*1.5*LA2^2*(DYCZ+FZWD)/(DYCZ+RWD)
   */
  processIgnoreError(() => {
    const resistances = getMiddleResistance(dcResistance, workflow)
    // (RAB3+RBC3+RCA3)/3*1.5*HA^2
    const ha = workflow.RatedCurrentHv
    const sumResistance = resistances[0] + resistances[1] + resistances[2]
    const value1 = (sumResistance / 3) * 1.5 * ha * ha

    // (GYCZ+FZWD)/(GYCZ+RWD)
    const gycz = getValueByMaterial(workflow.HVMaterial)
    const value2 = (gycz + load.fzwd) / (gycz + dcResistance.rwd)

    // (DYCZ+FZWD)/(DYCZ+RWD)
    const dycz = getValueByMaterial(workflow.LVMaterial)
    const value3 = (dycz + load.fzwd) / (dycz + dcResistance.rwd)

    // (Rab+Rbc+Rca)/3*1.5*LA^2
    const la = workflow.RatedCurrentLv
    let value4 = dcResistance.rab + dcResistance.rbc + dcResistance.rca
    value4 = (value4 / 3) * 1.5 * la * la

    const finalValue = value1 * value2 + value4 * value3
    load.fpr = isNaN(finalValue) ? '' : floatFormat(finalValue, 2)

    if (workflow.WorkflowType === '双低压' || workflow.WorkflowType === '三绕组') {
      // (RAB3+RBC3+RCA3)*1.5*(1000*RL1/HV/SQRT(3))^2
      let temp = (1000 * workflow.RatedPower1) / workflow.RatedVoltageHv / Math.sqrt(3)
      let value11 = (sumResistance / 3) * 1.5 * temp * temp
      let finalValue = value11 * value2 + value4 * value3
      load.fpr1 = isNaN(finalValue) ? '' : floatFormat(finalValue, 2)

      // (RAB3+RBC3+RCA3)*1.5*(1000*RL2/HV/SQRT(3))^2
      temp = (1000 * workflow.RatedPower2) / workflow.RatedVoltageHv / Math.sqrt(3)
      value11 = (sumResistance / 3) * 1.5 * temp * temp

      // (Rab2+Rbc2+Rca2)*1.5*LA2^2
      const la2 = workflow.RatedCurrentYv
      value4 = dcResistance.rab2_dup + dcResistance.rbc2_dup + dcResistance.rca2_dup
      value4 = (value4 / 3) * 1.5 * la2 * la2
      finalValue = value11 * value2 + value4 * value3
      load.fpr2 = isNaN(finalValue) ? '' : floatFormat(finalValue, 2)
    }
  })

  /**
   * 校正到额定电流时损耗
   * FPJ1=(HA/FIABC)^2*FP
   */
  processIgnoreError(() => {
    let value = workflow.RatedCurrentHv / load.fiabc
    value = value * value * load.fp
    load.fpj1 = value
  })

  /**
   * 校正到RL1下的额定电流时损耗
   * FPJ1-1=((1000*RL1/HV/SQRT(3))/FIABC-1)^2*FP-1   #FIABC-1和 FP-1是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    // (1000*RL1/HV/SQRT(3))/FIABC-1
    const temp =
      (1000 * workflow.RatedPower1) /
      workflow.RatedVoltageHv /
      Math.sqrt(3) /
      load.fiabc_1
    const value = temp * temp * load.fp_1
    load.fpj1_1 = value
  })

  /**
   * 校正到RL2下的额定电流时损耗
   * FPJ1-2=((1000*RL2/HV/SQRT(3))/FIABC-2)^2*FP-2   #FIABC-2和 FP-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    // (1000*RL2/HV/SQRT(3))/FIABC-2
    const temp =
      (1000 * workflow.RatedPower2) /
      workflow.RatedVoltageHv /
      Math.sqrt(3) /
      load.fiabc_2
    const value = temp * temp * load.fp_2
    load.fpj1_2 = value
  })

  /**
   * 温度系数
   * K=(GYCZ+CKWD)/(GYCZ+FZWD)
   */
  let K = 0
  processIgnoreError(() => {
    const gycz = getValueByMaterial(workflow.HVMaterial)
    K = (gycz + ckwd) / (gycz + load.fzwd)
  })

  /**
   * 校正到参考温度时损耗
   * FPJ2=(FPJ1+FPR*(K^2-1))/K
   */
  processIgnoreError(() => {
    const value = (load.fpj1 + parseFloat(load.fpr) * (K * K - 1)) / K
    if (!isNaN(value))
      load.fpj2 = value
  })

  /**
   * 校正到参考温度时损耗
   * FPJ2-1=(FPJ1-1+FPR1*(K^2-1))/K   #FPJ1-1是字段
   *
   * FPJ2-2=(FPJ1-2+FPR2*(K^2-1))/K   #FPJ1-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    let value = (load.fpj1_1 + parseFloat(load.fpr1) * (K * K - 1)) / K
    if (!isNaN(value))
      load.fpj2_1 = value

    value = (load.fpj1_2 + parseFloat(load.fpr2) * (K * K - 1)) / K
    if (!isNaN(value))
      load.fpj2_2 = value
  })

  /**
   * 负载试验损耗余度
   * FSYD=(FPJ2/FSBZ-1)*100
   */
  processIgnoreError(() => {
    const value = (load.fpj2 / getNumber(load.fsbz) - 1) * 100
    if (!isNaN(value))
      load.fsyd = value
  })

  /**
   * 负载试验阻抗电压
   * FUK=SQRT((HA/FIABC)*FUABC/HV*100)^2+(FPJ1/10RL)^2*(K^2-1))
   */
  processIgnoreError(() => {
    // (HA/FIABC)*FUABC/HV*100)
    const value1 =
      (((workflow.RatedCurrentHv / load.fiabc) * load.fuabc) /
        workflow.RatedVoltageHv) *
      100

    // (FPJ1/10RL)^2*(K^2-1))
    let value2 = load.fpj1 / 10 / workflow.RatedPower
    value2 = value2 * value2 * (K * K - 1)

    const value = Math.sqrt(value1 * value1 + value2)
    if (!isNaN(value))
      load.fuk = value
  })

  /**
   * RL1下负载试验阻抗电压
   * FUK-1=SQRT(((1000*RL1/HV/SQRT(3))/FIABC-1)*FUABC-1/HV*100)^2+(FPJ1/10RL1)^2*(K^2-1)) #FIABC-1 FUABC-1是字段
   * FUK-1=SQRT(
   * (
   * (
   * 1000*RL1/HV/SQRT(3))/FIABC-1
   * )*FUABC-1/HV*100
   * )^2
   * +
   * (FPJ1/10RL1)^2
   * *(K^2-1)
   * ) #FIABC-1 FUABC-1是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    // ((1000*RL1/HV/SQRT(3))/FIABC-1)
    const value1 =
      (1000 * workflow.RatedPower1) /
      workflow.RatedVoltageHv /
      Math.sqrt(3) /
      load.fiabc_1

    // FUABC-1/HV*100
    const value2 = (load.fuabc_1 / workflow.RatedVoltageHv) * 100

    // (FPJ1/10RL1)
    const value3 = load.fpj1 / 10 / workflow.RatedPower1

    // (K^2-1)
    const value4 = K * K - 1

    const value = Math.sqrt(Math.pow(value1 * value2, 2) + value3 * value3 * value4)
    if (!isNaN(value))
      load.fuk_1 = value
  })

  /**
   * RL2下负载试验阻抗电压
   * FUK-2=SQRT(((1000*RL2/HV/SQRT(3))/FIABC-2)*FUABC-2/HV*100)^2+(FPJ2/10RL2)^2*(K^2-1)) #FIABC-2 FUABC-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    // ((1000*RL2/HV/SQRT(3))/FIABC-2)
    const value1 =
      (1000 * workflow.RatedPower2) /
      workflow.RatedVoltageHv /
      Math.sqrt(3) /
      load.fiabc_2

    // FUABC-2/HV*100
    const value2 = ((load.fuabc_2) / workflow.RatedVoltageHv) * 100

    // (FPJ2/10RL2)
    const value3 = load.fpj2 / 10 / workflow.RatedPower2

    // (K^2-1)
    const value4 = K * K - 1

    const value = Math.sqrt(Math.pow(value1 * value2, 2) + value3 * value3 * value4)
    if (!isNaN(value))
      load.fuk_2 = value
  })

  /**
   * 负载试验阻抗电压余度
   * DYYD=(FUK/ZKBZ-1)*100
   */
  processIgnoreError(() => {
    const value = (load.fuk / getNumber(load.zkbz) - 1) * 100
    if (!isNaN(value))
      load.dyyd = value
  })

  /**
   * RL1负载试验阻抗电压余度
   * DYYD-1=(FUK-1/ZKBZ-1)*100    FUK-1是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    const value = ((load.fuk_1) / getNumber(load.zkbz) - 1) * 100
    if (!isNaN(value))
      load.dyyd_1 = value
  })

  /**
   * RL2负载试验阻抗电压余度
   * DYYD-2=(FUK-2/ZKBZ1-1)*100    FUK-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压' && workflow.WorkflowType !== '三绕组') {
      return
    }
    const value = ((load.fuk_2) / getNumber(load.zkbz1) - 1) * 100
    if (!isNaN(value))
      load.dyyd_2 = value
  })
}
function assignNoLoad(noLoad: NoLoadDef, workflow: WorkflowDef) {
  if (noLoad == null) {
    return
  }
  noLoad.ksbz = workflow.NoLoadLossesS
  noLoad.iobz = workflow.NoLoadCurrentS
  /**
   * 空载试验总损耗校正值
   * KPJ=LV/KUABC*KPABC
   */
  processIgnoreError(() => {
    const kpj = (workflow.RatedVoltageLv / noLoad.kuabc) * noLoad.kpabc
    if (!isNaN(kpj))
      noLoad.kpj = Math.round(kpj)
  })

  /**
   * 空载试验损耗余度
   * KSYD=(KPJ/KSBZ-1)*100
   */
  processIgnoreError(() => {
    const ksyd = (noLoad.kpj / getNumber(noLoad.ksbz) - 1) * 100
    if (!isNaN(ksyd))
      noLoad.ksyd = ksyd
  })

  /**
   * 空载电流百分数
   * KIO=KIABC/LA*100
   */
  processIgnoreError(() => {
    const kio = (noLoad.kiabc / workflow.RatedCurrentLv) * 100
    if (!isNaN(kio))
      noLoad.kio = kio
  })

  /**
   * 空载试验空载电流余度
   * DLYD=（KIO/IOBZ-1）*100
   */
  processIgnoreError(() => {
    const dlyd = (noLoad.kio / getNumber(noLoad.iobz) - 1) * 100
    if (!isNaN(dlyd))
      noLoad.dlyd = dlyd
  })
}
function assignInsulation(insulation: InsulationDef, dcResistance: DCResistanceDef, _workflow: WorkflowDef) {
  if (insulation == null) {
    return
  }
  try {
    insulation.jyjl1 = parseFloat(insulation.jyhl) >= 2000 ? 'PASS' : 'FAIL'
  } catch {
    insulation.jyjl1 = 'PASS'
  }
  try {
    insulation.jyjl2 = parseFloat(insulation.jylh) >= 2000 ? 'PASS' : 'FAIL'
  } catch {
    insulation.jyjl2 = 'PASS'
  }
  try {
    insulation.jyjl3 = parseFloat(insulation.jylh2) >= 2000 ? 'PASS' : 'FAIL'
  } catch {
    insulation.jyjl3 = 'PASS'
  }
  try {
    insulation.jyjl4 = parseFloat(insulation.jytx) >= 200 ? 'PASS' : 'FAIL'
  } catch {
    insulation.jyjl4 = 'PASS'
  }
  try {
    insulation.jyjl5 = parseFloat(insulation.jyxq) >= 2000 ? 'PASS' : 'FAIL'
  } catch {
    insulation.jyjl5 = 'PASS'
  }
  if (dcResistance != null) {
    insulation.jywd = dcResistance.rwd
  }
}
function assignInduction(induction: InductionDef, _workflow: WorkflowDef) {
  if (induction == null) {
    return
  }
  induction.gyjl = 'PASS'
}
function assignPressure(pressure: PressureDef, workflow: WorkflowDef, isDataPreview: boolean) {
  if (pressure == null || workflow == null) {
    return
  }
  const standard = calculatePressureStandard(workflow.InsulationLevel)
  if (isDataPreview) {
    pressure.nyjl1 = parseFloat(pressure.nyhl) >= parseFloat(standard.hv) ? 'PASS' : 'FAIL'
    pressure.nyjl2 = parseFloat(pressure.nylh) >= parseFloat(standard.lv) ? 'PASS' : 'FAIL'
    pressure.nyjl3 = parseFloat(pressure.nylh2) >= parseFloat(standard.lv2) ? 'PASS' : 'FAIL'
  }
  pressure.nysj = '60'
}
function assignPartialDischarge(partialDischarge: PartialDischargeDef, workflow: WorkflowDef) {
  if (partialDischarge == null || workflow == null) {
    return
  }
  partialDischarge.jfbz = workflow.PartialDischarge
  partialDischarge.jfdy18 = workflow.RatedVoltageHv * 1.8
  partialDischarge.jfdy13 = workflow.RatedVoltageHv * 1.3
  partialDischarge.t18 = 30
  partialDischarge.t13 = 180

  processIgnoreError(
    () => {
      const standard = getNumber(partialDischarge.jfbz)
      partialDischarge.jfjl =
        partialDischarge.pca13 <= standard &&
        partialDischarge.pcb13 <= standard &&
        partialDischarge.pcc13 <= standard
    },
    () => {
      partialDischarge.jfjl = true
    }
  )
}
function assignNoise(noise: NoiseDef, workflow: WorkflowDef) {
  if (noise == null || workflow == null) return
  noise.zsdy = workflow.RatedVoltageLv
  noise.zsbz = workflow.SoundLevel
}

/**
 * 做一些计算
 * @param report
 */
export function assignValueToReports(report: TestingReports, isDataPreview: boolean = true) {
  processIgnoreError(() => assignDCResistance(report.dcResistance, report.workflow))
  processIgnoreError(() => assignVoltageRatio(report.voltageRatio, report.workflow))
  processIgnoreError(() => assignLoad(report.load, report.dcResistance, report.workflow))
  processIgnoreError(() => assignNoLoad(report.noLoad, report.workflow))
  processIgnoreError(() => assignInsulation(report.insulation, report.dcResistance, report.workflow))
  processIgnoreError(() => assignInduction(report.induction, report.workflow))
  processIgnoreError(() => assignPressure(report.pressure, report.workflow, isDataPreview))
  processIgnoreError(() => assignPartialDischarge(report.partialDischarge, report.workflow))
  processIgnoreError(() => assignNoise(report.noise, report.workflow))
}

export function voltageRatioConvert(items: VoltageRatioNewDef[], workflow: WorkflowDef): VoltageRatioDef {
  var vmaps = new Map()
  items.forEach((item) => {
    vmaps.set(item.TappingPosition, item)
  })
  var vr = new VoltageRatioDef()
  vr.workflow_id = workflow.ID

  for (var i = 1; i <= 9; i++) {
    var item = vmaps.get(i) as VoltageRatioNewDef
    if (!item || item.TappingVoltage == 0) {
      continue
    }
    vr[`fjdy${i}`] = item.TappingVoltage
    vr[`bz${i}`] = item.CalRatio
    vr[`wca${i}`] = item.ErrorAB
    vr[`wcb${i}`] = item.ErrorBC
    vr[`wcc${i}`] = item.ErrorCA
    if (i == 1) {
      vr.ljz1 = item.ConnectionGroup1
      vr.ljz2 = item.ConnectionGroup2
    }
  }

  var item = vmaps.get(21) as VoltageRatioNewDef
  if (item != null) {
    vr.fjdy1_2 = item.TappingVoltage
    vr.bz1_2 = item.CalRatio
    vr.wca1_2 = item.ErrorAB
    vr.wcb1_2 = item.ErrorBC
    vr.wcc1_2 = item.ErrorCA
  }
  return vr
}

export function loadConvert(items: VoltageCurrentDef[], workflow: WorkflowDef): LoadDef {
  var hvToLv12: VoltageCurrentDef = null
  var hvToLv1: VoltageCurrentDef = null
  var hvToLv2: VoltageCurrentDef = null
  if (workflow.WorkflowType === '三绕组') {
    hvToLv12 = items.find((it) => it.load_type === '负载' && it.tapping_position === '高-低')
    hvToLv1 = items.find((it) => it.load_type === '负载' && it.tapping_position === '高-低1')
    hvToLv2 = items.find((it) => it.load_type === '负载' && it.tapping_position === '高-低2')
  } else {
    hvToLv12 = items.find((it) => it.load_type === '负载' && it.tapping_position === '额定')
    hvToLv1 = items.find((it) => it.load_type === '负载' && it.tapping_position === '最大')
    hvToLv2 = items.find((it) => it.load_type === '负载' && it.tapping_position === '最小')
  }

  var load = new LoadDef()
  load.workflow_id = workflow.ID
  if (hvToLv12) {
    load.fuab = hvToLv12.uab //  高压对低压1、2负载试验ab相电压
    load.fubc = hvToLv12.ubc //  高压对低压1、2负载试验bc相电压
    load.fuca = hvToLv12.uca //  高压对低压1、2负载试验ca相电压
    load.fuabc = hvToLv12.uabc //  高压对低压1、2负载试验三相平均电压
    load.fia = hvToLv12.ia //  高压对低压1、2负载试验a相电流
    load.fib = hvToLv12.ib //  高压对低压1、2负载试验b相电流
    load.fic = hvToLv12.ic //  高压对低压1、2负载试验c相电流
    load.fiabc = hvToLv12.iabc //  高压对低压1、2负载试验三相平均电流
    load.fp1 = hvToLv12.p1 //  高压对低压1、2负载试验a相损耗
    load.fp2 = hvToLv12.p2 //  高压对低压1、2负载试验b相损耗
    load.fp3 = hvToLv12.p3 //  高压对低压1、2负载试验c相损耗
    load.fp = Math.abs(hvToLv12.p) //  高压对低压1、2负载试验总损耗
  }

  if (hvToLv1) {
    load.fuab_1 = hvToLv1.uab //  高压对低压1负载试验ab相电压
    load.fubc_1 = hvToLv1.ubc //  高压对低压1负载试验bc相电压
    load.fuca_1 = hvToLv1.uca //  高压对低压1负载试验ca相电压
    load.fuabc_1 = hvToLv1.uabc //  高压对低压1负载试验三相平均电压
    load.fia_1 = hvToLv1.ia //  高压对低压1负载试验a相电流
    load.fib_1 = hvToLv1.ib //  高压对低压1负载试验b相电流
    load.fic_1 = hvToLv1.ic //  高压对低压1负载试验c相电流
    load.fiabc_1 = hvToLv1.iabc //  高压对低压1负载试验三相平均电流
    load.fp1_1 = hvToLv1.p1 //  高压对低压1负载试验a相损耗
    load.fp2_1 = hvToLv1.p2 //  高压对低压1负载试验b相损耗
    load.fp3_1 = hvToLv1.p3 //  高压对低压1负载试验c相损耗
    load.fp_1 = Math.abs(hvToLv1.p) //  高压对低压1负载试验总损耗
  }

  if (hvToLv2) {
    load.fuab_2 = hvToLv2.uab //  高压对低压1负载试验ab相电压
    load.fubc_2 = hvToLv2.ubc //  高压对低压1负载试验bc相电压
    load.fuca_2 = hvToLv2.uca //  高压对低压1负载试验ca相电压
    load.fuabc_2 = hvToLv2.uabc //  高压对低压1负载试验三相平均电压
    load.fia_2 = hvToLv2.ia //  高压对低压1负载试验a相电流
    load.fib_2 = hvToLv2.ib //  高压对低压1负载试验b相电流
    load.fic_2 = hvToLv2.ic //  高压对低压1负载试验c相电流
    load.fiabc_2 = hvToLv2.iabc //  高压对低压1负载试验三相平均电流
    load.fp1_2 = hvToLv2.p1 //  高压对低压1负载试验a相损耗
    load.fp2_2 = hvToLv2.p2 //  高压对低压1负载试验b相损耗
    load.fp3_2 = hvToLv2.p3 //  高压对低压1负载试验c相损耗
    load.fp_2 = Math.abs(hvToLv2.p) //  高压对低压1负载试验总损耗
  }
  return load
}

export function noLoadConvert(items: VoltageCurrentDef[], workflow: WorkflowDef): NoLoadDef {
  var noload = new NoLoadDef()
  noload.iobz = workflow.NoLoadCurrentS

  var it = items.find((it) => { return it.load_type === '空载' && it.tapping_position === '100%' })
  if (it == null) {
    return noload
  }
  noload.workflow_id = workflow.ID
  noload.kuab = it.uab
  noload.kubc = it.ubc
  noload.kuca = it.uca
  noload.kuabc = it.uabc
  noload.kia = it.ia
  noload.kib = it.ib
  noload.kic = it.ic
  noload.kiabc = it.iabc
  noload.kpa = it.p1
  noload.kpb = it.p2
  noload.kpc = it.p3
  noload.kpabc = Math.abs(it.p)
  return noload
}

export function inductionConvert(items: VoltageCurrentDef[], workflow: WorkflowDef): InductionDef {
  var induction = new InductionDef()
  induction.workflow_id = workflow.ID

  var it = items.find((it) => { return it.load_type === '感应' })
  if (it == null) {
    return induction
  }
  induction.workflow_id = workflow.ID
  induction.gydy = it.uabc
  induction.gypl = it.fu
  induction.gysj = it.induction_time + ''
  return induction
}

export function directResistanceConvert(items: DCResistanceNewDef[], workflow: WorkflowDef): DCResistanceDef {
  var dc = new DCResistanceDef()
  dc.workflow_id = workflow.ID

  var vmaps = new Map()
  items.forEach((item) => {
    item.Tapping = item.Tapping.replaceAll('电压', '电阻')
    if (item.Tapping === '额定分接') {
      item.Tapping = '额定分接相电阻'
    }
    if (item.Winding === '高压') {
      vmaps.set(item.Tapping, item)
    }
  })

  //先处理高压部分
  for (var i = 1; i <= 9; i++) {
    var item = vmaps.get(i.toString()) as DCResistanceNewDef
    if (!item) {
      continue
    }
    dc[`rab${i}`] = item.AB
    dc[`rbc${i}`] = item.BC
    dc[`rca${i}`] = item.CA
    if (i == 1) {
      dc.rwd = item.Temperature
    }
  }
  //高压额定
  var item = vmaps.get('额定分接相电阻') as DCResistanceNewDef
  if (item) {
    dc.rao = item.AB
    dc.rbo = item.BC
    dc.rco = item.CA
  }

  // 低压一 线电压
  var item = items.find((it) => { return it.Winding === '低压一' && it.Tapping === '线电阻' })
  if (item) {
    dc.rab = item.AB
    dc.rbc = item.BC
    dc.rca = item.CA
  }

  // 低压一 相电压
  var item = items.find((it) => { return it.Winding === '低压一' && it.Tapping === '相电阻' })
  if (item) {
    dc.rao_dup = item.AB
    dc.rbo_dup = item.BC
    dc.rco_dup = item.CA
  }

  // 低压二 线电压
  var item = items.find((it) => { return it.Winding === '低压二' && it.Tapping === '线电阻' })
  if (item) {
    dc.rab2_dup = item.AB
    dc.rbc2_dup = item.BC
    dc.rca2_dup = item.CA
  }

  // 低压二 相电压
  var item = items.find((it) => { return it.Winding === '低压二' && it.Tapping === '相电阻' })
  if (item) {
    dc.rao2_dup = item.AB
    dc.rbo2_dup = item.BC
    dc.rco2_dup = item.CA
  }

  return dc
}