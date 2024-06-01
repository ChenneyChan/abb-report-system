import { parseIndex } from '../excel-util'
import { WorkflowDef } from '@renderer/types'
import { getNumber } from '..'

interface Sheet {
  data: any[][]
}

function parseCell(sheet: Sheet, cellIndex: string): string {
  const indexs = parseIndex(cellIndex)
  if (indexs == null) {
    return ''
  }
  //   console.log(`index is ${indexs}`)
  const data = sheet.data[indexs[0]][indexs[1]]
  // return data === undefined ? '' : data
  if (typeof data == 'number') {
    return data.toString()
  }
  return data
}

function parseTappingVoltage(sheet: Sheet, cellIndex: string) {
  let value = parseCell(sheet, cellIndex)
  if (!value) {
    value = ''
  }
  if (value === '') {
    value = 'NULL'
  }
  return value
}

class Workflow extends WorkflowDef {
  //   constructor () {
  //   }

  toString() {
    console.log(this)
  }

  parseRefTemp(sheet: Sheet, index: string): boolean {
    let RefTemperature: string
    let isSingle: boolean
    const refTemp = parseCell(sheet, 'A' + index)
    console.log('refTemp ' + refTemp)
    const begin = refTemp.indexOf('(W') >= 0 ? refTemp.indexOf('(W') + 2 : refTemp.indexOf('(') + 1
    const end = refTemp.indexOf(')')
    const pureStr = refTemp.substring(begin, end)
    console.log(`pureStr ${pureStr}`)
    const spilt = pureStr.indexOf('/')
    if (spilt > 0) {
      isSingle = false
      RefTemperature = pureStr.split('/')[1]
    } else {
      isSingle = true
      RefTemperature = pureStr
    }
    console.log('RefTemperature = ' + RefTemperature)
    this.RefTemperature = RefTemperature
    return isSingle
  }

  parseSheet(sheet: Sheet, type: string) {
    if (type != '常规产品' && type != '双低压') {
      throw new Error('invalid type ' + type)
    }
    this.WorkflowType = type

    // 双低压等容
    const isDLVSamePower = type == '双低压' && parseCell(sheet, 'Q29').indexOf('Rla') < 0
    console.log('isDLVSamePower ' + isDLVSamePower)

    if (type == '常规产品' || isDLVSamePower) {
      this.RatedPower = parseCell(sheet, 'Q6')
      this.RatedVoltageHv = parseCell(sheet, 'F13')
      this.RatedVoltageLv = parseCell(sheet, 'F14')
      this.RatedCurrentHv = parseCell(sheet, 'F15')
      this.RatedCurrentLv = parseCell(sheet, 'F18')
      this.RatedVoltageInterval = parseCell(sheet, 'C3')
      if (isDLVSamePower) {
        this.RatedPower = getNumber(this.RatedPower).toString()
        const v = getNumber(this.RatedPower)
        this.RatedPower1 = (v / 2).toString()
        this.RatedPower2 = (v / 2).toString()
        const ratedVoltageLvs = this.RatedVoltageLv.split('-')
        this.RatedVoltageLv = ratedVoltageLvs[0]
        this.RatedVoltageYv = ratedVoltageLvs.length > 1 ? ratedVoltageLvs[1] : null
        const ratedCurrentLvs = this.RatedCurrentLv.split('-')
        this.RatedCurrentLv = ratedCurrentLvs[0]
        this.RatedCurrentYv = ratedCurrentLvs.length > 1 ? ratedCurrentLvs[1] : null
        if (this.RatedVoltageInterval == '' || this.RatedVoltageInterval == null) {
          const RatedVoltageInterval = parseCell(sheet, 'A3')
          const begin = RatedVoltageInterval.indexOf('+')
          const end = RatedVoltageInterval.indexOf('/')
          this.RatedVoltageInterval = RatedVoltageInterval.substring(begin, end)
        }
      } else {
        this.RatedPower1 = null
        this.RatedPower2 = null
        this.RatedVoltageYv = null
        this.RatedCurrentYv = null
      }
    } else if (type == '双低压') {
      const RatedPower = parseCell(sheet, 'Q6')
      this.RatedPower = RatedPower.split('(')[0]
      let begin = RatedPower.indexOf('(')
      let end = RatedPower.indexOf(')')
      const SubRatedPower = RatedPower.substring(begin + 1, end)
      const SubRatedPowers = SubRatedPower.split('+')
      this.RatedPower1 = SubRatedPowers[0]
      this.RatedPower2 = SubRatedPowers.length > 1 ? SubRatedPowers[1] : ''
      this.RatedVoltageHv = parseCell(sheet, 'F13')
      this.RatedVoltageLv = parseCell(sheet, 'F14')
      this.RatedVoltageYv = parseCell(sheet, 'F15')
      this.RatedCurrentHv = parseCell(sheet, 'F16')
      this.RatedCurrentLv = parseCell(sheet, 'F17')
      this.RatedCurrentYv = parseCell(sheet, 'F18')
      const RatedVoltageInterval = parseCell(sheet, 'A3')
      begin = RatedVoltageInterval.indexOf('+')
      end = RatedVoltageInterval.indexOf('/')
      this.RatedVoltageInterval = RatedVoltageInterval.substring(begin, end)
    }
    this.No = parseCell(sheet, 'Q5')
    this.Date = parseCell(sheet, 'L36')
    this.CAL = parseCell(sheet, 'F11')
    this.Type = parseCell(sheet, 'F5')
    this.Phase = parseCell(sheet, 'F7')
    this.Frequency = parseCell(sheet, 'F8')
    if (typeof this.Frequency === 'string') {
      this.Frequency = this.Frequency.toLowerCase().replace('hz', '')
    }
    this.CONNSymbol = parseCell(sheet, 'Q7')
    this.CoolingType = parseCell(sheet, 'Q8')
    this.Location = parseCell(sheet, 'Q9')
    this.InsulationLevel = parseCell(sheet, 'Q10')
    this.InsulationClass = parseCell(sheet, 'F10')

    this.TecnicalStandard = parseCell(sheet, 'F6')
    this.ProtectionDegree = parseCell(sheet, 'K5')
    this.FirstOrderNo = parseCell(sheet, 'F9')

    this.SoundLevel = parseCell(sheet, 'H30')
    this.PartialDischarge = parseCell(sheet, 'H31')
    this.NoLoadCurrentS = parseCell(sheet, 'H29')
    this.NoLoadCurrentD = parseCell(sheet, 'L29')
    this.ResistanceAO = parseCell(sheet, 'U26')
    this.ResistanceBO = parseCell(sheet, 'U27')
    this.ResistanceCO = parseCell(sheet, 'U28')

    let loadLossIndex = ''
    let totalLossIndex = ''
    if (type == '常规产品' || isDLVSamePower) {
      this.CoreTempRise = parseCell(sheet, 'H26')
      this.HWTempRise = parseCell(sheet, 'H27')
      this.LWTempRise = parseCell(sheet, 'H28')
      this.ResistanceHW = !isDLVSamePower ? parseCell(sheet, 'Q22') : parseCell(sheet, 'Q22').split('-')[0]
      if (!isDLVSamePower) {
        this.ResistanceYW = null
        this.ResistanceLW = parseCell(sheet, 'Q24')
      } else {
        // 0.002065(d)-0.0006437(y)
        const v = parseCell(sheet, 'Q24').split('-')
        this.ResistanceYW = getNumber(v[0]).toString()
        this.ResistanceLW = v.length > 1 ? getNumber(v[1]).toString() : null
      }
      this.NoLoadLossesS = parseCell(sheet, 'H23')
      this.NoLoadLossesD = parseCell(sheet, 'L23')
      this.ImpedanceS = parseCell(sheet, 'H25')
      this.ImpedanceD = parseCell(sheet, 'L25')
      this.ImpedanceYS = !isDLVSamePower ? null : this.ImpedanceS
      this.ResistanceAO2 = !isDLVSamePower ? null : this.ResistanceAO
      this.ResistanceBO2 = !isDLVSamePower ? null : this.ResistanceBO
      this.ResistanceCO2 = !isDLVSamePower ? null : this.ResistanceCO
      loadLossIndex = '22'
      totalLossIndex = '24'
    } else if (type == '双低压') {
      this.CoreTempRise = parseCell(sheet, 'H25')
      this.HWTempRise = parseCell(sheet, 'H26')
      this.LWTempRise = parseCell(sheet, 'H27')
      this.ResistanceHW = parseCell(sheet, 'Q20')
      this.ResistanceYW = parseCell(sheet, 'Q22')
      this.ResistanceLW = parseCell(sheet, 'Q24')
      this.NoLoadLossesS = parseCell(sheet, 'H21')
      this.NoLoadLossesD = parseCell(sheet, 'L21')
      this.ImpedanceS = parseCell(sheet, 'H23')
      this.ImpedanceD = parseCell(sheet, 'L23')
      this.ImpedanceYS = parseCell(sheet, 'H24')
      this.ResistanceAO2 = parseCell(sheet, 'U29')
      this.ResistanceBO2 = parseCell(sheet, 'U30')
      this.ResistanceCO2 = parseCell(sheet, 'U31')
      loadLossIndex = '20'
      totalLossIndex = '22'
    }

    // 计算备注
    const Remarks = [parseCell(sheet, 'Q2'), parseCell(sheet, 'Q3'), parseCell(sheet, 'Q4')].filter(
      (v) => v && v !== ''
    )
    if (Remarks.length > 0) this.Remark = Remarks[0]
    else this.Remark = ''

    /**
     * 计算温度
     * 双低压和常规，都是一样的逻辑
     * 有两个温度的时候，取K列；只有一个温度的时候，先取K列，没有，再取H列
     */
    const isSingleTemp = this.parseRefTemp(sheet, loadLossIndex)
    console.log(`isSingleTemp ${isSingleTemp}`)
    if (isSingleTemp) {
      const loadLossK = parseCell(sheet, 'K' + loadLossIndex)
      const loadLossH = parseCell(sheet, 'H' + loadLossIndex)
      const loadLoss = loadLossK && loadLossK.trim() != '' ? loadLossK : loadLossH
      const totalLossK = parseCell(sheet, 'K' + totalLossIndex)
      const totalLossH = parseCell(sheet, 'H' + totalLossIndex)
      const totalLoss = totalLossK && totalLossK.trim() != '' ? totalLossK : totalLossH
      if (getNumber(this.RefTemperature) == 75) {
        this.LoadLosses75S = loadLoss
        this.TotalLosses75S = totalLoss
      } else {
        this.LoadLosses145S = loadLoss
        this.TotalLosses145S = totalLoss
      }
      console.log('loass_k ' + loadLossK + ' ' + totalLossK)
      console.log('loass_h ' + loadLossH + ' ' + totalLossH)
    } else {
      this.LoadLosses75S = parseCell(sheet, 'H' + loadLossIndex)
      this.LoadLosses75D = parseCell(sheet, 'L' + loadLossIndex)
      this.LoadLosses145S = parseCell(sheet, 'K' + loadLossIndex)
      this.LoadLosses145D = parseCell(sheet, 'O' + loadLossIndex)
      this.TotalLosses75S = parseCell(sheet, 'H' + totalLossIndex)
      this.TotalLosses75D = parseCell(sheet, 'L' + totalLossIndex)
      this.TotalLosses145S = parseCell(sheet, 'K' + totalLossIndex)
      this.TotalLosses145D = parseCell(sheet, 'O' + totalLossIndex)
    }

    // 计算分接电压
    const tappingVoltages = [
      parseTappingVoltage(sheet, 'Q12'),
      parseTappingVoltage(sheet, 'Q13'),
      parseTappingVoltage(sheet, 'Q14'),
      parseTappingVoltage(sheet, 'Q15'),
      parseTappingVoltage(sheet, 'Q16'),
      parseTappingVoltage(sheet, 'Q17'),
      parseTappingVoltage(sheet, 'Q18'),
      type == '常规产品' || isDLVSamePower ? parseTappingVoltage(sheet, 'Q19') : 'NULL',
      type == '常规产品' || isDLVSamePower ? parseTappingVoltage(sheet, 'Q20') : 'NULL'
    ]
    let tvString = ''
    for (const v of tappingVoltages) {
      tvString = tvString + v + ' '
    }
    tvString = tvString.trim()
    this.TappingVoltages = tvString
    console.log(`TappingVoltages = ${tvString}`)

    this.HVMaterial = 'Cu'
    this.LVMaterial = 'Cu'

    const soundLevel = parseCell(sheet, 'A30')
    this.SoundPowerLevel = soundLevel.indexOf('Power') >= 0

    if (this.CoreTempRise?.trim().length == 0) {
      this.CoreTempRise = undefined
    }
  }
}

export default Workflow
