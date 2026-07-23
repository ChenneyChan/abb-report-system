// 温升测试通道定义表
// 对应数据库表 tempRiseChannelDefinition
import { ExperimentDataFieldDef } from '@renderer/types'
import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'

const tableName = 'tempRiseChannelDefinition'

/** 单个温度通道定义 */
export interface ChannelDef {
 index: number
 roleKey: string
 roleName: string
 title: string
 probe: string
}

/** 通道定义表数据结构 */
export class TempRiseChannelDefinitionDef {
  id: number
  workflow_id: string
  cooling_mode: string
  channel_defs: string // JSON 数组字符串
  updated_at: string
}

export const TempRiseChannelDefinitionFieldsDef: ExperimentDataFieldDef[] = [
  { name: 'id', routine_desc: 'ID', hv_spc_desc: 'ID', dlv_desc: 'ID', key: true },
  { name: 'workflow_id', routine_desc: '工作令', hv_spc_desc: '工作令', dlv_desc: '工作令', key: true },
  { name: 'cooling_mode', routine_desc: '冷却方式', hv_spc_desc: '冷却方式', dlv_desc: '冷却方式', key: true },
  { name: 'channel_defs', routine_desc: '通道定义', hv_spc_desc: '通道定义', dlv_desc: '通道定义', key: false },
  { name: 'updated_at', routine_desc: '更新时间', hv_spc_desc: '更新时间', dlv_desc: '更新时间', key: false },
]

export class TempRiseChannelDefinition {
  static dbOp = new CommonBeanDbOp<TempRiseChannelDefinitionDef>(tableName)

  // 获取指定工作令与冷却方式的通道定义列表（解析 JSON）
  // 采集系统写入的 channel_defs 为 PascalCase（RoleKey/Title/RoleName/Probe/IsActive/RowIndex），
  // 这里归一化为代码使用的 camelCase ChannelDef，过滤 IsActive=false 的未启用通道，按 RowIndex/index 升序。
  static async getChannelDefs(workflow_id: string, cooling_mode: string): Promise<ChannelDef[]> {
    let rows: TempRiseChannelDefinitionDef[] = []
    try {
      rows = await this.dbOp.query(`workflow_id = "${workflow_id}" AND cooling_mode = "${cooling_mode}"`)
    } catch (e) {
      console.error('query tempRiseChannelDefinition failed', e)
      return []
    }
    if (rows == null || rows.length === 0) {
      return []
    }
    try {
      const defs = JSON.parse(rows[0].channel_defs)
      if (!Array.isArray(defs)) {
        return []
      }
      return defs
        .map((d: any) => {
          const isActive = d.IsActive ?? d.isActive
          return {
            index: d.index ?? d.RowIndex ?? 0,
            roleKey: d.roleKey ?? d.RoleKey ?? '',
            roleName: d.roleName ?? d.RoleName ?? '',
            title: d.title ?? d.Title ?? '',
            probe: d.probe ?? d.Probe ?? '',
            isActive,
          } as ChannelDef & { isActive?: boolean }
        })
        .filter((d) => d.isActive !== false)
        .sort((a, b) => a.index - b.index)
    } catch (e) {
      console.error('parse channel_defs failed', e)
      return []
    }
  }
}
