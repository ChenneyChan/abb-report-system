import { WorkflowDef } from '@renderer/types'
import { DCResistance } from '../bean/d-c-resistance'
import { Induction } from '../bean/induction'
import { Insulation } from '../bean/insulation'
import { Load } from '../bean/load'
import { NoLoad } from '../bean/no-load'
import { PartialDischarge } from '../bean/partial-discharge'
import { Pressure } from '../bean/pressure'
import { VoltageRatio } from '../bean/voltage-ratio'
import { getLogger } from '../logger'
import { FaltalRecord, ReportEventData, SoundReport, TestingReports } from '../../../../types'
import { assignValueToReports } from '@renderer/utils/dataProcessor'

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

  const dcResistances = await DCResistance.getByWorkflowId(workflow.ID)
  const insulations = await Insulation.getByWorkflowId(workflow.ID)
  const inductions = await Induction.getByWorkflowId(workflow.ID)
  const loads = await Load.getByWorkflowId(workflow.ID)
  const noLoads = await NoLoad.getByWorkflowId(workflow.ID)
  const partialDischarges = await PartialDischarge.getByWorkflowId(workflow.ID)
  const pressures = await Pressure.getByWorkflowId(workflow.ID)
  const voltageRatios = await VoltageRatio.getByWorkflowId(workflow.ID)

  // send request
  const data = {
    workflow: workflow,
    dcResistance: dcResistances && dcResistances.length > 0 ? dcResistances[0] : null,
    insulation: insulations && insulations.length > 0 ? insulations[0] : null,
    induction: inductions && inductions.length > 0 ? inductions[0] : null,
    load: loads && loads.length > 0 ? loads[0] : null,
    noLoad: noLoads && noLoads.length > 0 ? noLoads[0] : null,
    partialDischarge: partialDischarges && partialDischarges.length > 0 ? partialDischarges[0] : null,
    pressure: pressures && pressures.length > 0 ? pressures[0] : null,
    voltageRatio: voltageRatios && voltageRatios.length > 0 ? voltageRatios[0] : null
  } as TestingReports
  assignValueToReports(data)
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
