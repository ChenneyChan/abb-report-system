import fs from 'fs'
import { tmpdir } from 'os'
import { exec, ExecException } from 'child_process'
import path from 'path'
import Workbook from 'xlsx-template'
import { FaltalRecord } from '../../../types'

// const templateFilePath = ''
const templateFolderPath = path.join(process.cwd(), '/extraResources')
// if (process.env.NODE_ENV === 'development') {
//   templateFolderPath = path.join(process.cwd(), '/extraResources', 'template.zip')
// }
console.log(`templateFolderPath ${templateFolderPath}`)

const processData = (values: any) => {
  if (values.workflow != null && values.workflow.Date != null) {
    values.workflow.Date = values.workflow.Date.split(' ')[0]
  }
  if (values.dcResistance != null) {
    if (values.dcResistance.rab != null) {
      const value = parseFloat(values.dcResistance.rab) * 1000
      values.dcResistance.rab = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rbc != null) {
      const value = parseFloat(values.dcResistance.rbc) * 1000
      values.dcResistance.rbc = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rca != null) {
      const value = parseFloat(values.dcResistance.rca) * 1000
      values.dcResistance.rca = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rao_dup != null) {
      const value = parseFloat(values.dcResistance.rao_dup) * 1000
      values.dcResistance.rao_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rbo_dup != null) {
      const value = parseFloat(values.dcResistance.rbo_dup) * 1000
      values.dcResistance.rbo_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rco_dup != null) {
      const value = parseFloat(values.dcResistance.rco_dup) * 1000
      values.dcResistance.rco_dup = !isNaN(value) ? value : ''
    }

    if (values.dcResistance.rab2_dup != null) {
      const value = parseFloat(values.dcResistance.rab2_dup) * 1000
      values.dcResistance.rab2_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rbc2_dup != null) {
      const value = parseFloat(values.dcResistance.rbc2_dup) * 1000
      values.dcResistance.rbc2_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rca2_dup != null) {
      const value = parseFloat(values.dcResistance.rca2_dup) * 1000
      values.dcResistance.rca2_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rao2_dup != null) {
      const value = parseFloat(values.dcResistance.rao2_dup) * 1000
      values.dcResistance.rao2_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rbo2_dup != null) {
      const value = parseFloat(values.dcResistance.rbo2_dup) * 1000
      values.dcResistance.rbo2_dup = !isNaN(value) ? value : ''
    }
    if (values.dcResistance.rco2_dup != null) {
      const value = parseFloat(values.dcResistance.rco2_dup) * 1000
      values.dcResistance.rco2_dup = !isNaN(value) ? value : ''
    }
  }
  if (values.voltageRatio != null) {
    for (let i = 1; i <= 9; i++) {
      if (values.voltageRatio['wca' + i] != null && values.voltageRatio['wca' + i].length != 0) {
        const value = parseFloat(values.voltageRatio['wca' + i])
        values.voltageRatio['wca' + i] = value / 100
      }
      if (values.voltageRatio['wcb' + i] != null && values.voltageRatio['wca' + i].length != 0) {
        const value = parseFloat(values.voltageRatio['wcb' + i])
        values.voltageRatio['wcb' + i] = value / 100
      }
      if (values.voltageRatio['wcc' + i] != null && values.voltageRatio['wcc' + i].length != 0) {
        const value = parseFloat(values.voltageRatio['wcc' + i])
        values.voltageRatio['wcc' + i] = value / 100
      }
    }

    if (values.voltageRatio.fjdy1_2 != null && values.voltageRatio.fjdy1_2.length != 0) {
      const value = parseFloat(values.voltageRatio.fjdy1_2)
      values.voltageRatio.fjdy1_2 = value / 100
    }
    if (values.voltageRatio.wca1_2 != null && values.voltageRatio.wca1_2.length != 0) {
      const value = parseFloat(values.voltageRatio.wca1_2)
      values.voltageRatio.wca1_2 = value / 100
    }
    if (values.voltageRatio.wcb1_2 != null && values.voltageRatio.wcb1_2.length != 0) {
      const value = parseFloat(values.voltageRatio.wcb1_2)
      values.voltageRatio.wcb1_2 = value / 100
    }
    if (values.voltageRatio.wcc1_2 != null && values.voltageRatio.wcc1_2.length != 0) {
      const value = parseFloat(values.voltageRatio.wcc1_2)
      values.voltageRatio.wcc1_2 = value / 100
    }
  }
}

const jsonToExcel = (values: any, inFile: string, sheet: number | string, outFile: string) => {
  // Load an XLSX file into memory
  const data = fs.readFileSync(inFile)
  console.log('open source file success')

  // Create a template
  const template = new Workbook()
  template.loadTemplate(data)

  console.log('done load template')

  // Replacements take place on first sheet
  const sheetNumber = sheet

  // Perform substitution
  template.substitute(sheetNumber, values)

  // //   Get binary data
  // const result = template.generate<Buffer>()

  // // Write to xlsx file
  // fs.writeFileSync(outFile, result, 'binary')
}

function writeSourceRecord(json: string) {
  const file = tmpdir + '\\' + '__temp__source_data__.xlsx'
  const obj = JSON.parse(json)
  const is_dlv = obj.workflow.WorkflowType === '双低压' || obj.workflow.WorkflowType === '三绕组'
  const template_file = is_dlv ? 'source_data_dlv_template.xlsx' : 'source_data_template.xlsx'

  if (is_dlv) {
    const workflow = obj.workflow
    obj.extend = {}
    try {
      obj.extend.value1 = (parseFloat(workflow.RatedPower1) / parseFloat(workflow.RatedVoltageHv) / Math.sqrt(3)) * 1000 // RL1/HV/SQRT(3)
      obj.extend.value2 = (parseFloat(workflow.RatedPower2) / parseFloat(workflow.RatedVoltageHv) / Math.sqrt(3)) * 1000 // RL2/HV/SQRT(3)
      console.log(obj.extend)
    } catch (err) {
      console.log(err)
    }
  }
  // 对数据做一下处理
  processData(obj)

  jsonToExcel(obj, path.join(templateFolderPath, 'templates', template_file), 1, file)
  return file
}

export function printWorkflow(workflowJsonString: string, callback: (error?: any, success?: boolean) => void) {
  console.log('print workflow')

  const file = tmpdir + '\\' + '__temp__workflow__.json'
  console.log(`save json to file : ${file}`)

  try {
    fs.writeFileSync(file, workflowJsonString, {})
    console.log('save to json file success')

    const sourceDataExcel = writeSourceRecord(workflowJsonString)
    console.log(`sourceDataExcel = ${sourceDataExcel}`)

    const executablePath = path.join(process.cwd(), 'extraResources', 'workflow-printer', 'FrameworkExcel.exe')

    const cmd = executablePath + ' ' + file + ' ' + sourceDataExcel
    exec(cmd, (err: ExecException) => {
      if (err) {
        console.log(err)
        callback(err, false)
      } else {
        callback(null, true)
      }
    })
  } catch (err) {
    console.log(`fail to write json file ${err}`)
    callback(err, false)
  }
}

export function exportFatalRecords(fatals: FaltalRecord[], outFile: string) {
  try {
    console.log(`exportFatalRecords, out = ${outFile}`)
    jsonToExcel({ fatals }, path.join(templateFolderPath, 'templates', 'fatal_records_template.xlsx'), 1, outFile)
    return true
  } catch {
    return false
  }
}

export function printSound(data: string, callback: (error?: any, success?: boolean) => void) {
  console.log('print sound')

  const file = tmpdir + '\\' + '__temp__sound__.json'
  console.log(`save json to file : ${file}`)

  const json = data
  try {
    fs.writeFileSync(file, json, {})
    console.log('save to json file success')

    const executablePath = path.join(process.cwd(), 'extraResources', 'workflow-printer', 'FrameworkExcel.exe')

    const cmd = executablePath + ' ' + file + ' NULL_FOR_SOUND'
    exec(cmd, (err: ExecException) => {
      if (err) {
        console.log(err)
        callback(err, false)
      } else {
        callback(null, true)
      }
    })
  } catch (err) {
    console.log(`fail to write json file ${err}`)
    callback(err, false)
  }
}
