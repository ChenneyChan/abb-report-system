import { WorkflowDef } from '@renderer/types'
import { Insulation, InsulationDef } from './bean/insulation'
import { Pressure, PressureDef } from './bean/pressure'
import { getLogger } from './logger'
import { TestingReports } from '../../../types'
import { DCResistanceDef } from '@renderer/utils/bean/d-c-resistance'
import { VoltageRatioDef } from '@renderer/utils/bean/voltage-ratio'
import { LoadDef } from '@renderer/utils/bean/load'
import { NoLoadDef } from '@renderer/utils/bean/no-load'
import { InductionDef } from '@renderer/utils/bean/induction'
import { PartialDischargeDef } from '@renderer/utils/bean/partial-discharge'
import { floatFormat, getNumber, processIgnoreError, valueOfKey } from '@renderer/utils/index'
import { NoiseDef } from './bean/noise'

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
    const s1 = valueOfKey(object, key1)
    const s2 = valueOfKey(object, key2)
    const s3 = valueOfKey(object, key3)
    if (s1 == null || s1 === '' || s2 == null || s2 === '' || s3 == null || s3 === '') return null
    v1 = parseFloat(s1)
    v2 = parseFloat(s2)
    v3 = parseFloat(s3)
  } catch {
    return null
  }
  if (isNaN(v1) || isNaN(v2) || isNaN(v3)) {
    return null
  }
  const values = [v1, v2, v3] as number[]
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
    if (voltage.trim() == workflow.RatedVoltageHv) {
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
    dcResistance.bbhch = floatFormat(Math.max(...bbhchs), 2)
  }

  // 低压线电阻不平衡差
  const bbhcl = calculateResistanceNoBalance(dcResistance, 'rab', 'rbc', 'rca')
  dcResistance.bbhcl = bbhcl != null ? floatFormat(bbhcl, 2) : ''

  /**
   * 低压相电阻不平衡差
   * ao的计算（DYCZ+75）/（DYCZ+RWD）*Rao-JGRao
   * bo的计算（DYCZ+75）/（DYCZ+RWD）*Rbo-JGRbo
   * co的计算（DYCZ+75）/（DYCZ+RWD）*Rco-JGRco
   * Cu-235、Al-225，RWD是温度
   */
  processIgnoreError(() => {
    const dycz = getValueByMaterial(workflow.LVMaterial)
    const baseValue = (dycz + 75) / (dycz + parseFloat(dcResistance.rwd))
    const ao = baseValue * parseFloat(dcResistance.rao_dup) - parseFloat(workflow.ResistanceAO)
    const bo = baseValue * parseFloat(dcResistance.rbo_dup) - parseFloat(workflow.ResistanceBO)
    const co = baseValue * parseFloat(dcResistance.rco_dup) - parseFloat(workflow.ResistanceCO)
    const obj = { ao, bo, co }
    const bbhcl1 = calculateResistanceNoBalance(obj, 'ao', 'bo', 'co')
    dcResistance.bbhcl1 = bbhcl1 != null ? floatFormat(bbhcl1, 2) : ''
  })
}
function assignVoltageRatio(voltageRatio: VoltageRatioDef, workflow: WorkflowDef) {
  if (voltageRatio == null || workflow == null) {
    return
  }
  try {
    let range = 0.5
    // viewData.standardValue = '±0.5'
    const v = parseFloat(workflow.ImpedanceS) * 0.1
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
    const ha = parseFloat(workflow.RatedCurrentHv)
    const sumResistance = resistances[0] + resistances[1] + resistances[2]
    const value1 = (sumResistance / 3) * 1.5 * ha * ha

    // (GYCZ+FZWD)/(GYCZ+RWD)
    const gycz = getValueByMaterial(workflow.HVMaterial)
    const value2 = (gycz + parseFloat(load.fzwd)) / (gycz + parseFloat(dcResistance.rwd))

    // (DYCZ+FZWD)/(DYCZ+RWD)
    const dycz = getValueByMaterial(workflow.LVMaterial)
    const value3 = (dycz + parseFloat(load.fzwd)) / (dycz + parseFloat(dcResistance.rwd))

    // (Rab+Rbc+Rca)/3*1.5*LA^2
    const la = parseFloat(workflow.RatedCurrentLv)
    let value4 = parseFloat(dcResistance.rab) + parseFloat(dcResistance.rbc) + parseFloat(dcResistance.rca)
    value4 = (value4 / 3) * 1.5 * la * la

    const finalValue = value1 * value2 + value4 * value3
    load.fpr = isNaN(finalValue) ? '' : floatFormat(finalValue, 2)

    if (workflow.WorkflowType === '双低压') {
      // (RAB3+RBC3+RCA3)*1.5*(1000*RL1/HV/SQRT(3))^2
      let temp = (1000 * parseFloat(workflow.RatedPower1)) / parseFloat(workflow.RatedVoltageHv) / Math.sqrt(3)
      let value11 = (sumResistance / 3) * 1.5 * temp * temp
      let finalValue = value11 * value2 + value4 * value3
      load.fpr1 = isNaN(finalValue) ? '' : floatFormat(finalValue, 2)

      // (RAB3+RBC3+RCA3)*1.5*(1000*RL2/HV/SQRT(3))^2
      temp = (1000 * parseFloat(workflow.RatedPower2)) / parseFloat(workflow.RatedVoltageHv) / Math.sqrt(3)
      value11 = (sumResistance / 3) * 1.5 * temp * temp

      // (Rab2+Rbc2+Rca2)*1.5*LA2^2
      const la2 = parseFloat(workflow.RatedCurrentYv)
      value4 = parseFloat(dcResistance.rab2_dup) + parseFloat(dcResistance.rbc2_dup) + parseFloat(dcResistance.rca2_dup)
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
    let value = parseFloat(workflow.RatedCurrentHv) / parseFloat(load.fiabc)
    value = value * value * parseFloat(load.fp)
    load.fpj1 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 校正到RL1下的额定电流时损耗
   * FPJ1-1=((1000*RL1/HV/SQRT(3))/FIABC-1)^2*FP-1   #FIABC-1和 FP-1是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    // (1000*RL1/HV/SQRT(3))/FIABC-1
    const temp =
      (1000 * parseFloat(workflow.RatedPower1)) /
      parseFloat(workflow.RatedVoltageHv) /
      Math.sqrt(3) /
      parseFloat(load.fiabc_1)
    const value = temp * temp * parseFloat(load.fp_1)
    load.fpj1_1 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 校正到RL2下的额定电流时损耗
   * FPJ1-2=((1000*RL2/HV/SQRT(3))/FIABC-2)^2*FP-2   #FIABC-2和 FP-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    // (1000*RL2/HV/SQRT(3))/FIABC-2
    const temp =
      (1000 * parseFloat(workflow.RatedPower2)) /
      parseFloat(workflow.RatedVoltageHv) /
      Math.sqrt(3) /
      parseFloat(load.fiabc_2)
    const value = temp * temp * parseFloat(load.fp_2)
    load.fpj1_2 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 温度系数
   * K=(GYCZ+CKWD)/(GYCZ+FZWD)
   */
  let K = 0
  processIgnoreError(() => {
    const gycz = getValueByMaterial(workflow.HVMaterial)
    K = (gycz + ckwd) / (gycz + parseFloat(load.fzwd))
  })

  /**
   * 校正到参考温度时损耗
   * FPJ2=(FPJ1+FPR*(K^2-1))/K
   */
  processIgnoreError(() => {
    const value = (parseFloat(load.fpj1) + parseFloat(load.fpr) * (K * K - 1)) / K
    load.fpj2 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 校正到参考温度时损耗
   * FPJ2-1=(FPJ1-1+FPR1*(K^2-1))/K   #FPJ1-1是字段
   *
   * FPJ2-2=(FPJ1-2+FPR2*(K^2-1))/K   #FPJ1-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    let value = (parseFloat(load.fpj1_1) + parseFloat(load.fpr1) * (K * K - 1)) / K
    load.fpj2_1 = isNaN(value) ? '' : floatFormat(value, 2)

    value = (parseFloat(load.fpj1_2) + parseFloat(load.fpr2) * (K * K - 1)) / K
    load.fpj2_2 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 负载试验损耗余度
   * FSYD=(FPJ2/FSBZ-1)*100
   */
  processIgnoreError(() => {
    const value = (parseFloat(load.fpj2) / getNumber(load.fsbz) - 1) * 100
    load.fsyd = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 负载试验阻抗电压
   * FUK=SQRT((HA/FIABC)*FUABC/HV*100)^2+(FPJ1/10RL)^2*(K^2-1))
   */
  processIgnoreError(() => {
    // (HA/FIABC)*FUABC/HV*100)
    const value1 =
      (((parseFloat(workflow.RatedCurrentHv) / parseFloat(load.fiabc)) * parseFloat(load.fuabc)) /
        parseFloat(workflow.RatedVoltageHv)) *
      100

    // (FPJ1/10RL)^2*(K^2-1))
    let value2 = parseFloat(load.fpj1) / 10 / parseFloat(workflow.RatedPower)
    value2 = value2 * value2 * (K * K - 1)

    const value = Math.sqrt(value1 * value1 + value2)
    load.fuk = isNaN(value) ? '' : floatFormat(value, 2)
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
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    // ((1000*RL1/HV/SQRT(3))/FIABC-1)
    const value1 =
      (1000 * parseFloat(workflow.RatedPower1)) /
      parseFloat(workflow.RatedVoltageHv) /
      Math.sqrt(3) /
      parseFloat(load.fiabc_1)

    // FUABC-1/HV*100
    const value2 = (parseFloat(load.fuabc_1) / parseFloat(workflow.RatedVoltageHv)) * 100

    // (FPJ1/10RL1)
    const value3 = parseFloat(load.fpj1) / 10 / parseFloat(workflow.RatedPower1)

    // (K^2-1)
    const value4 = K * K - 1

    const value = Math.sqrt(Math.pow(value1 * value2, 2) + value3 * value3 * value4)
    load.fuk_1 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * RL2下负载试验阻抗电压
   * FUK-2=SQRT(((1000*RL2/HV/SQRT(3))/FIABC-2)*FUABC-2/HV*100)^2+(FPJ2/10RL2)^2*(K^2-1)) #FIABC-2 FUABC-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    // ((1000*RL2/HV/SQRT(3))/FIABC-2)
    const value1 =
      (1000 * parseFloat(workflow.RatedPower2)) /
      parseFloat(workflow.RatedVoltageHv) /
      Math.sqrt(3) /
      parseFloat(load.fiabc_2)

    // FUABC-2/HV*100
    const value2 = (parseFloat(load.fuabc_2) / parseFloat(workflow.RatedVoltageHv)) * 100

    // (FPJ2/10RL2)
    const value3 = parseFloat(load.fpj2) / 10 / parseFloat(workflow.RatedPower2)

    // (K^2-1)
    const value4 = K * K - 1

    const value = Math.sqrt(Math.pow(value1 * value2, 2) + value3 * value3 * value4)
    load.fuk_2 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * 负载试验阻抗电压余度
   * DYYD=(FUK/ZKBZ-1)*100
   */
  processIgnoreError(() => {
    const value = (parseFloat(load.fuk) / getNumber(load.zkbz) - 1) * 100
    load.dyyd = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * RL1负载试验阻抗电压余度
   * DYYD-1=(FUK-1/ZKBZ-1)*100    FUK-1是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    const value = (parseFloat(load.fuk_1) / getNumber(load.zkbz) - 1) * 100
    load.dyyd_1 = isNaN(value) ? '' : floatFormat(value, 2)
  })

  /**
   * RL2负载试验阻抗电压余度
   * DYYD-2=(FUK-2/ZKBZ1-1)*100    FUK-2是字段
   */
  processIgnoreError(() => {
    if (workflow.WorkflowType !== '双低压') {
      return
    }
    const value = (parseFloat(load.fuk_2) / getNumber(load.zkbz1) - 1) * 100
    load.dyyd_2 = isNaN(value) ? '' : floatFormat(value, 2)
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
    const kpj = (parseFloat(workflow.RatedVoltageLv) / parseFloat(noLoad.kuabc)) * parseFloat(noLoad.kpabc)
    noLoad.kpj = isNaN(kpj) ? '' : Math.round(kpj).toString()
  })

  /**
   * 空载试验损耗余度
   * KSYD=(KPJ/KSBZ-1)*100
   */
  processIgnoreError(() => {
    const ksyd = (parseFloat(noLoad.kpj) / getNumber(noLoad.ksbz) - 1) * 100
    noLoad.ksyd = isNaN(ksyd) ? '' : floatFormat(ksyd, 2)
  })

  /**
   * 空载电流百分数
   * KIO=KIABC/LA*100
   */
  processIgnoreError(() => {
    const kio = (parseFloat(noLoad.kiabc) / parseFloat(workflow.RatedCurrentLv)) * 100
    noLoad.kio = isNaN(kio) ? '' : floatFormat(kio, 2)
  })

  /**
   * 空载试验空载电流余度
   * DLYD=（KIO/IOBZ-1）*100
   */
  processIgnoreError(() => {
    const dlyd = (parseFloat(noLoad.kio) / getNumber(noLoad.iobz) - 1) * 100
    noLoad.dlyd = isNaN(dlyd) ? '' : floatFormat(dlyd, 2)
  })
}
function assignInsulation(insulation: InsulationDef, dcResistance: DCResistanceDef, workflow: WorkflowDef) {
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
function assignInduction(induction: InductionDef, workflow: WorkflowDef) {
  if (induction == null) {
    return
  }
  induction.gyjl = 'PASS'
}
function assignPressure(pressure: PressureDef, workflow: WorkflowDef) {
  if (pressure == null || workflow == null) {
    return
  }
  const standard = calculatePressureStandard(workflow.InsulationLevel)
  pressure.nyjl1 = parseFloat(pressure.nyhl) >= parseFloat(standard.hv) ? 'PASS' : 'FAIL'
  pressure.nyjl2 = parseFloat(pressure.nylh) >= parseFloat(standard.lv) ? 'PASS' : 'FAIL'
  pressure.nyjl3 = parseFloat(pressure.nylh2) >= parseFloat(standard.lv2) ? 'PASS' : 'FAIL'
  pressure.nysj = '60'
}
function assignPartialDischarge(partialDischarge: PartialDischargeDef, workflow: WorkflowDef) {
  if (partialDischarge == null || workflow == null) {
    return
  }
  partialDischarge.jfbz = workflow.PartialDischarge
  partialDischarge.jfdy1 = parseFloat(workflow.RatedVoltageHv) * 1.8 + ''
  partialDischarge.jfdy2 = parseFloat(workflow.RatedVoltageHv) * 1.3 + ''
  partialDischarge.t1 = '30'
  partialDischarge.t2 = '180'

  processIgnoreError(
    () => {
      const standard = getNumber(partialDischarge.jfbz)
      partialDischarge.jfjl =
        parseFloat(partialDischarge.pca2) <= standard &&
        parseFloat(partialDischarge.pcb2) <= standard &&
        parseFloat(partialDischarge.pcc2) <= standard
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
export function assignValueToReports(report: TestingReports) {
  processIgnoreError(() => assignDCResistance(report.dcResistance, report.workflow))
  processIgnoreError(() => assignVoltageRatio(report.voltageRatio, report.workflow))
  processIgnoreError(() => assignLoad(report.load, report.dcResistance, report.workflow))
  processIgnoreError(() => assignNoLoad(report.noLoad, report.workflow))
  processIgnoreError(() => assignInsulation(report.insulation, report.dcResistance, report.workflow))
  processIgnoreError(() => assignInduction(report.induction, report.workflow))
  processIgnoreError(() => assignPressure(report.pressure, report.workflow))
  processIgnoreError(() => assignPartialDischarge(report.partialDischarge, report.workflow))
  processIgnoreError(() => assignNoise(report.noise, report.workflow))
}
