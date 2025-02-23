import { WorkflowDef } from '@renderer/types'
import { Insulation } from '../bean/insulation'
import { PartialDischarge } from '../bean/partial-discharge'
import { Pressure } from '../bean/pressure'
import { getLogger } from '../logger'
import { CommTempRiseReport, FaltalRecord, ReportEventData, SoundReport, TestingReports } from '../../../types'
import { assignValueToReports, directResistanceConvert, inductionConvert, loadConvert, noLoadConvert, voltageRatioConvert } from '@renderer/utils/dataProcessor'
import { VoltageCurrent } from '../bean/voltage-current'
import { VoltageRatioNew } from '../bean/voltage-ratio-new'
import { DCResistanceNew } from '../bean/d-c-resistance-new'
import { CommonTempRiseTestResistanceDef } from '../bean/common-temp-rise-resistance'

const logger = getLogger('config')

const ipcRenderer = require('electron').ipcRenderer

export async function printWorkflow(workflow: WorkflowDef, callback: (success: boolean) => void) {
  // listen for replay
  ipcRenderer.once('m-event-print-workflow-reply', (event, arg) => {
    logger.info(`print result = ${arg}`)
    console.log(arg)
    callback(true)
  })

  logger.info(`request print for workflow ${workflow.ID}`)

  const dcResistances = await DCResistanceNew.getByWorkflowId(workflow.ID)
  const insulations = await Insulation.getByWorkflowId(workflow.ID)
  const partialDischarges = await PartialDischarge.getByWorkflowId(workflow.ID)
  const pressures = await Pressure.getByWorkflowId(workflow.ID)
  const voltageCurrentNewList = await VoltageCurrent.getByWorkflowId(workflow.ID)
  const voltageRatioNewList = await VoltageRatioNew.getByWorkflowId(workflow.ID)

  const noLoad = noLoadConvert(voltageCurrentNewList, workflow)
  const load = loadConvert(voltageCurrentNewList, workflow)
  const induction = inductionConvert(voltageCurrentNewList, workflow)
  const voltageRatio = voltageRatioConvert(voltageRatioNewList, workflow)
  const dcResistance = directResistanceConvert(dcResistances, workflow)

  // send request
  const data = {
    workflow: workflow,
    dcResistance: dcResistance,
    insulation: (insulations != null && insulations.length > 0) ? insulations[0] : null,
    induction: induction,
    load: load,
    noLoad: noLoad,
    partialDischarge: (partialDischarges != null && partialDischarges.length > 0) ? partialDischarges[0] : null,
    pressure: (pressures != null && pressures.length > 0) ? pressures[0] : null,
    voltageRatio: voltageRatio
  } as TestingReports
  assignValueToReports(data, false)
  ipcRenderer.send('m-event-print-workflow', JSON.stringify(data))
}

export function exportFatalRecords(workflows: WorkflowDef[], outFile: string, callback: (success: boolean) => void) {
  const fatals = [] as FaltalRecord[]
  workflows.forEach((workflow) => {
    console.log(`fatalInfo : ${workflow.FatalMark}`)
    if (workflow.FatalMark != null && workflow.FatalMark.trim() != '') {
      const fatal = {
        ID: workflow.ID,
        No: workflow.No,
        Type: workflow.Type,
        Date: workflow.Date,
        FatalMark: workflow.FatalMark
      } as FaltalRecord
      fatals.push(fatal)
    }
  })
  console.log(`exportFatalRecords, workflow count ${workflows.length} fatals count ${fatals.length}`)
  const promise = new Promise((resolve, reject) => {
    const data = {} as ReportEventData
    data.values = fatals
    data.outfile = outFile
    const ret = ipcRenderer.sendSync('m-event-export-fatals', data)
    if (ret) {
      resolve(true)
    } else {
      reject()
    }
  })
  promise.then(() => callback(true)).catch(() => callback(false))
}

export function printSound(data: SoundReport, callback: (success: boolean) => void) {
  console.log(`print sound for workflow-id ${data.workflow?.ID}`)
  // listen for replay
  ipcRenderer.once('m-event-print-sound-reply', (event, arg) => {
    logger.info(`print result = ${arg}`)
    console.log(arg)
    callback(true)
  })
  ipcRenderer.send('m-event-print-sound', JSON.stringify(data))
}

export function exportCommTempRise(data: CommTempRiseReport, callback: (success: boolean) => void) {
  console.log(`print commTempRise for workflow-id ${data.workflow?.ID}`)
  // listen for replay
  ipcRenderer.once('m-event-comm-temp-rise-reply', (event, arg) => {
    logger.info(`print result = ${arg}`)
    console.log(arg)
    callback(true)
  })
  ipcRenderer.send('m-event-comm-temp-rise', JSON.stringify(data))
}

export function exportCommTempRiseResisitance(data, callback: (success: boolean) => void) {
  console.log(`print commTempRiseResistance`)
  // listen for replay
  ipcRenderer.once('m-event-comm-temp-rise-resistance-reply', (event, arg) => {
    logger.info(`print result = ${arg}`)
    console.log(arg)
    callback(true)
  })
  ipcRenderer.send('m-event-comm-temp-rise-resistance', JSON.stringify(data))
}