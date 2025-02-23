import { BeanFieldDef } from '@renderer/types/bean'

export interface Pagination {
  currentPage: number // 当前显示第几页
  pageSize: number // 每页显示条目个数
}

export interface FilterKey {
  type: string
  value: string
}

export class WorkflowDef {
  ID:string = '' // 内部编号
  WorkflowType = '' // 工作令类型
  RatedPower:number = null // 额定容量
  RatedPower1:number = null // 额定容量1
  RatedPower2:number = null // 额定容量2
  RatedVoltageHv:number = null // 高压侧额定电压
  RatedVoltageLv:number = null // 低压侧额定电压 \ 低压侧1额定电压
  RatedVoltageYv:number = null // 低压侧2额定电压
  RatedCurrentHv:number = null // 高压侧额定电流
  RatedCurrentLv:number = null // 低压侧额定电流 \ 低压侧1额定电流
  RatedCurrentYv:number = null // 低压侧2额定电流
  RatedVoltageInterval = '' // 分接
  No = '' // 图号
  Date = '' // 试验日期
  CAL = '' // 计算单号
  Type = '' // 型号
  Phase = '' // 相数
  Frequency:number = null // 频率
  CONNSymbol = '' // 联结组别
  CoolingType = '' // 冷却方式
  Location = '' // 使用条件
  InsulationLevel = '' // 绝缘水平
  InsulationClass = '' // 绝缘等级
  CoreTempRise:number = null // 铁芯温升(K)
  HWTempRise:number = null // 高压线圈温升(K)
  LWTempRise:number = null // 低压线圈温升(K)
  YWTempRise:number = null // 低压线圈温升(K)
  SoundLevel = '' // 变压器噪声(dB)
  PartialDischarge = '' // 局放(pc)
  TecnicalStandard = '' // 参考标准
  ResistanceAO:number = null // 'AO结构电阻'
  ResistanceBO:number = null // 'BO结构电阻'
  ResistanceCO:number = null // 'CO结构电阻'
  ResistanceAO2:number = null // 'AO结构电阻2'
  ResistanceBO2:number = null // 'BO结构电阻2'
  ResistanceCO2:number = null // 'CO结构电阻2'
  Operator = '' // '操作员'

  ProtectionDegree = '' // 防护等级
  FirstOrderNo = '' // 图号的首次工作令
  ResistanceHW:number = null // 75°时高压线圈电阻
  ResistanceLW:number = null // 75°时低压线圈电阻
  ResistanceYW:number = null // 75°时低压线圈电阻
  LoadLosses75S = '' // 负载损耗75°标准值
  LoadLosses75D = '' // 负载损耗75°设计值
  LoadLosses145S = '' // 负载损耗145°标准值
  LoadLosses145D = '' // 负载损耗145°设计值
  NoLoadLossesS = '' // 空载损耗标准值
  NoLoadLossesD = '' // 空载损耗设计值
  TotalLosses75S = '' // 总损耗75°标准值
  TotalLosses75D = '' // 总损耗75°设计值
  TotalLosses145S = '' // 总损耗145°标准值
  TotalLosses145D = '' // 总损耗145°设计值
  ImpedanceS = '' // 阻抗标准值
  ImpedanceD = '' // 阻抗设计值
  ImpedanceYS = '' // 阻抗标准值1
  NoLoadCurrentS = '' // 空载电流标准值(%)
  NoLoadCurrentD = '' // 空载电流设计值(%)
  Remark = '' // 备注
  RefTemperature = '' // 参考温度

  TappingVoltages = '' // 分接电压，由9个电压值拼接，如下格式：'100 200 300 400 500 NULL NULL NULL NULL'
  FatalMark = '' // 错误标记
  HVMaterial = '' // 高压材质
  LVMaterial = '' // 低压材质
  SoundPowerLevel = false // 是否Power类型的SoundLevel

  // 下面是水冷独有的 A32是冷却剂
  Coolant = '' // 水冷产品，冷却剂   D32
  FanMode = '' // 水冷产品，风机模式 I32
  Flow:number = null // 水冷产品，流量，m3/h D33
  K2: number = null // 水冷产品，k2 I33
  BackpackPower:number = null // 水冷产品，背包功率 D34
  TempRiseReference = '' // 水冷产品，温升参考 I34
  ExternalCirculation = '' // 水冷产品，外循环 O32
  FirstTempRise = '' // 水冷产品，首台温升 O33
  BackpackPerformance = '' // 水冷产品，背包性能 O34

  //下面是温升产品数据，温升试验时写入
  TempRiseTestingVoltage:number = null // 试验电压
  TempRiseTestingCurrent:number = null // 试验电流
  TempRiseHVCorrectionFactor:number = null // 高压校正系数
  TempRiseLVCorrectionFactor:number = null // 低压校正系数
  TempRiseRelativeTo = '' // 相对于
}

export class SelectOptions {
  label: string
  value: string
}

export class ExperimentDataFieldDef implements BeanFieldDef {
  name!: string // 字段名
  routine_desc!: string // 双绕组、水冷实验字段描述
  hv_spc_desc!: string // 高压串并联实验字段描述
  dlv_desc!: string // 三绕组实验字段描述
  key?: boolean // 是否key字段
  parent_key?: boolean
  is_standard?: boolean // 是否标准值
  is_testing_value?: boolean // 是否测量值
  db_ignore?: boolean // 是否在数据库里忽略
  is_selector?: boolean // 是否为选项参数
  select_options?: SelectOptions[] // 选项
}

export const isValidKey = (x: object, k: string): k is keyof typeof x => {
  return k in x
}
