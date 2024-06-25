import { BeanFieldDef } from '@renderer/types/bean'

export function isValidKey(obj: object, key: string): key is keyof typeof obj {
  return key in obj
}
export function valueOfKey(obj: object, key: string): any {
  return isValidKey(obj, key) ? obj[key] : null
}

export function genSqlFieldMask(beanFieldDef: BeanFieldDef[]): string[] {
  let fields = ''
  let masks = ''
  const beanDef = beanFieldDef
  for (let index = 0; index < beanDef.length; index++) {
    if (index !== 0) {
      fields += ', '
      masks += ', '
    }
    fields += beanDef[index].name
    if (beanDef[index].key) {
      masks += '0'
    } else {
      masks += '?'
    }
  }
  return [fields, masks]
}

export function genSqlFieldMaskIgnoreKey(beanFieldDef: BeanFieldDef[]): string[] {
  let fields = ''
  let masks = ''
  const beanDef = beanFieldDef
  for (let index = 0; index < beanDef.length; index++) {
    if (index !== 0) {
      fields += ', '
      masks += ', '
    }
    fields += beanDef[index].name
    masks += '?'
  }
  return [fields, masks]
}

// var time1 = new Date().format("yyyy-MM-dd HH:mm:ss");
// var time2 = new Date(time).format("yyyy-MM-dd");
export function dataFormat(date: Date, fmt: string): string {
  const o = {
    'M+': date.getMonth() + 1, //月份
    'd+': date.getDate(), //日
    'h+': date.getHours() % 12 == 0 ? 12 : date.getHours() % 12, //小时
    'H+': date.getHours(), //小时
    'm+': date.getMinutes(), //分
    's+': date.getSeconds(), //秒
    'q+': Math.floor((date.getMonth() + 3) / 3), //季度
    S: date.getMilliseconds() //毫秒
  }
  if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
  for (const k in o)
    if (new RegExp('(' + k + ')').test(fmt))
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length == 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length))
  return fmt
}

export function dateTimeFormat(dateTime: string): string {

  // 使用 Date.parse() 解析日期时间字符串  
  var timestamp = Date.parse(dateTime);

  // 创建一个新的 Date 对象  
  var date = new Date(timestamp);

  // 格式化日期时间  
  var formattedDate =
    date.getFullYear() + '-' +
    ('0' + (date.getMonth() + 1)).slice(-2) + '-' +
    ('0' + date.getDate()).slice(-2) + ' ' +
    ('0' + date.getHours()).slice(-2) + ':' +
    ('0' + date.getMinutes()).slice(-2) + ':' +
    ('0' + date.getSeconds()).slice(-2);

  return formattedDate
}

// export function beanInit(bean: object) {
//   const keys = Object.keys(bean)
//
//   keys.forEach((key) => {
//     if (isValidKey(bean, key)) {
//       if (bean[key] === undefined) bean[key] = ''
//     }
//   })
// }

export const processIgnoreError = (func: () => void, errorHandler?: (error) => void) => {
  try {
    func()
  } catch (err) {
    if (errorHandler) {
      errorHandler(err)
    } else {
      console.log(`error:${err}`)
      console.log(err)
    }
  }
}

export function floatFormat(value: number, bits: number): string {
  const result = value.toFixed(bits)
  const splited = result.split('.')
  if (splited.length != 2) {
    return result
  }
  const beforeDot = splited[0]
  let afterDot = splited[1]

  let nonZeroSize = 0
  for (let i = afterDot.length - 1; i >= 0; i--) {
    if (afterDot[i] !== '0') {
      break
    }
    nonZeroSize++
  }
  if (nonZeroSize === afterDot.length) {
    return beforeDot
  }
  afterDot = afterDot.substring(0, afterDot.length + 1 - nonZeroSize)

  return beforeDot + '.' + afterDot
}

export function getNumber(stringWithNumber: string): number {
  const re = /-?\d+\.?\d*/
  const value = re.exec(stringWithNumber)
  if (value && value[0]) return parseFloat(value[0])
  return null
}

export function isValidNumber(value: any): boolean {
  return value !== null && value !== undefined && !Number.isNaN(Number(value));
}

export function numberToString(value: number): string {
  return isValidNumber(value) ? value.toString() : ""
}