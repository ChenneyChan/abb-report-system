// import Workbook from 'xlsx-template'
// const xlsxTemplate = require('xlsx-template')
import xlsxTemplate from 'xlsx-template'

import fs from 'fs'
import path from 'path'

// const templateFilePath = ''
const templateFolderPath = path.join(process.cwd(), '/extraResources')
// if (process.env.NODE_ENV === 'development') {
//   templateFolderPath = path.join(process.cwd(), '/extraResources', 'template.zip')
// }
console.log(`templateFolderPath ${templateFolderPath}`)

function dataToXlsx(template: string, values: object, outfile: string) {
  // Load an XLSX file into memory
  const templateFile = path.join(templateFolderPath, 'templates', template)
  console.log(`templateFilePath ${templateFile}`)
  try {
    const data = fs.readFileSync(templateFile)
    console.log('done read file, try write template')
    // Create a template
    const xlsx = new xlsxTemplate(data)
    // Replacements take place on first sheet
    const sheetNumber = 1
    // Perform substitution
    xlsx.substitute(sheetNumber, values)
    // Get binary data
    const result = xlsx.generate()
    // Write to xlsx file
    fs.writeFileSync(outfile, result, 'binary')
    return true
  } catch (err) {
    console.log(`fail to generate report with template ${err}`)
    return false
  }
}

export default dataToXlsx
