import { getConnectionAsync } from './index'
import { MysqlError, OkPacket, PoolConnection } from 'mysql'
import { WorkflowDef } from '@renderer/types'
import { getLogger } from '@renderer/utils/logger'

const logger = getLogger('workflow-db-op')

function query(currentPage: number, pageSize: number, key?: string, order?: string): Promise<WorkflowDef[]> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection: PoolConnection) => {
        const start = (currentPage - 1) * pageSize
        const limit = ` limit ${start}, ${pageSize}`
        const condition = key != null && key !== '' ? ' WHERE ' + key : ''

        connection.query(
          'SELECT * FROM workflow' + condition + ' ' + (order ? order : '') + ' ' + limit,
          function (error: MysqlError | null, results: WorkflowDef[]) {
            connection.release()
            if (error) {
              reject(error)
              return
            }
            console.log(`result size ${results.length}`)
            // 数据库读出的boolean类型值是0/1，需要转成boolean
            for (let i = 0; i < results.length; i++) {
              const soundPowerLevel = results[i].SoundPowerLevel
              if (typeof soundPowerLevel == 'number') {
                const n = soundPowerLevel as number
                results[i].SoundPowerLevel = n == 0 ? false : true
              }
            }
            resolve(results)
          }
        )
      })
      .catch((e) => {
        logger.error('fail to quer workflow', e)
      })
  })
}

function updateId(workflow: WorkflowDef, newId: string): Promise<OkPacket> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection) => {
        connection.query('UPDATE workflow SET ID = ? WHERE ID = ?', [newId, workflow.ID], (err, result) => {
          connection.end()
          if (err) {
            reject(err)
          } else {
            resolve(result)
          }
        })
      })
      .catch((err) => reject(err))
  })
}

function update(workflow: WorkflowDef, isNew: boolean): Promise<OkPacket> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection: PoolConnection) => {
        const fields =
          'ID, RatedPower, RatedVoltageHv, RatedVoltageLv, RatedCurrentHv, RatedCurrentLv, No, Date, CAL, Type, Phase, Frequency, CONNSymbol, CoolingType, Location, InsulationLevel, InsulationClass, ' +
          'CoreTempRise, HWTempRise, LWTempRise, YWTempRise, SoundLevel, PartialDischarge, TecnicalStandard, ResistanceAO, ResistanceBO, ResistanceCO, Operator, ' +
          'ProtectionDegree, FirstOrderNo, ResistanceHW, ResistanceLW, LoadLosses75S, LoadLosses75D, LoadLosses145S, LoadLosses145D, NoLoadLossesS, ' +
          'NoLoadLossesD, TotalLosses75S, TotalLosses75D, TotalLosses145S, TotalLosses145D, ImpedanceS, ImpedanceD, NoLoadCurrentS, NoLoadCurrentD, ' +
          'RatedVoltageInterval, Remark, RefTemperature, WorkflowType, FatalMark, HVMaterial, LVMaterial, TappingVoltages, SoundPowerLevel, ' +
          'RatedPower1, RatedPower2, RatedVoltageYv, RatedCurrentYv, ResistanceAO2, ResistanceBO2, ResistanceCO2, ResistanceYW, ImpedanceYS, ' +
          'Coolant, FanMode, Flow, K2, BackpackPower, TempRiseReference, ExternalCirculation, FirstTempRise, BackpackPerformance'
        const masks =
          '?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
          '?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
          '?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
          '?, ?, ?, ?, ?, ?, ?, ?, ?'
        let addSql
        let addSqlParams
        if (isNew) {
          addSql = `INSERT INTO workflow(${fields}) VALUES(${masks})`
          addSqlParams = [
            workflow.ID,
            workflow.RatedPower,
            workflow.RatedVoltageHv,
            workflow.RatedVoltageLv,
            workflow.RatedCurrentHv,
            workflow.RatedCurrentLv,
            workflow.No,
            workflow.Date,
            workflow.CAL,
            workflow.Type,
            workflow.Phase,
            workflow.Frequency,
            workflow.CONNSymbol,
            workflow.CoolingType,
            workflow.Location,
            workflow.InsulationLevel,
            workflow.InsulationClass,
            workflow.CoreTempRise,
            workflow.HWTempRise,
            workflow.LWTempRise,
            workflow.YWTempRise,
            workflow.SoundLevel,
            workflow.PartialDischarge,
            workflow.TecnicalStandard,
            workflow.ResistanceAO,
            workflow.ResistanceBO,
            workflow.ResistanceCO,
            workflow.Operator,
            workflow.ProtectionDegree,
            workflow.FirstOrderNo,
            workflow.ResistanceHW,
            workflow.ResistanceLW,
            workflow.LoadLosses75S,
            workflow.LoadLosses75D,
            workflow.LoadLosses145S,
            workflow.LoadLosses145D,
            workflow.NoLoadLossesS,
            workflow.NoLoadLossesD,
            workflow.TotalLosses75S,
            workflow.TotalLosses75D,
            workflow.TotalLosses145S,
            workflow.TotalLosses145D,
            workflow.ImpedanceS,
            workflow.ImpedanceD,
            workflow.NoLoadCurrentS,
            workflow.NoLoadCurrentD,
            workflow.RatedVoltageInterval,
            workflow.Remark,
            workflow.RefTemperature,
            workflow.WorkflowType,
            workflow.FatalMark,
            workflow.HVMaterial,
            workflow.LVMaterial,
            workflow.TappingVoltages,
            workflow.SoundPowerLevel,
            workflow.RatedPower1,
            workflow.RatedPower2,
            workflow.RatedVoltageYv,
            workflow.RatedCurrentYv,
            workflow.ResistanceAO2,
            workflow.ResistanceBO2,
            workflow.ResistanceCO2,
            workflow.ResistanceYW,
            workflow.ImpedanceYS,
            workflow.Coolant,
            workflow.FanMode,
            workflow.Flow,
            workflow.K2,
            workflow.BackpackPower,
            workflow.TempRiseReference,
            workflow.ExternalCirculation,
            workflow.FirstTempRise,
            workflow.BackpackPerformance
          ]
        } else {
          addSql =
            'UPDATE workflow SET ' +
            'RatedPower = ?, RatedVoltageHv = ?, RatedVoltageLv = ?, RatedCurrentHv = ?, RatedCurrentLv = ?, ' +
            'No = ?, Date = ?, CAL = ?, Type = ?, Phase = ?, Frequency = ?, CONNSymbol = ?, CoolingType = ?, Location = ?, ' +
            'InsulationLevel = ?, InsulationClass = ?, CoreTempRise = ?, HWTempRise = ?, LWTempRise = ?, YWTempRise = ?, SoundLevel = ?, PartialDischarge = ?, TecnicalStandard = ?,' +
            'ResistanceAO = ?, ResistanceBO = ?, ResistanceCO = ?, Operator = ?,' +
            'ProtectionDegree = ?, FirstOrderNo = ?, ResistanceHW = ?, ResistanceLW = ?, LoadLosses75S = ?, LoadLosses75D = ?, ' +
            'LoadLosses145S = ?, LoadLosses145D = ?, NoLoadLossesS = ?, NoLoadLossesD = ?, TotalLosses75S = ?, TotalLosses75D = ?, ' +
            'TotalLosses145S = ?, TotalLosses145D = ?, ImpedanceS = ?, ImpedanceD = ?, NoLoadCurrentS = ?, NoLoadCurrentD = ?, ' +
            'RatedVoltageInterval = ?, Remark = ?, RefTemperature = ?, WorkflowType = ?, FatalMark = ?, HVMaterial = ?, LVMaterial = ?, SoundPowerLevel = ?, ' +
            'RatedPower1 = ?, RatedPower2 = ?, RatedVoltageYv = ?, RatedCurrentYv = ?, ResistanceAO2 = ?, ResistanceBO2 = ?, ResistanceCO2 = ?, ResistanceYW = ?, ImpedanceYS = ?, ' +
            'Coolant = ?, FanMode = ?, Flow = ?, K2 = ?, BackpackPower = ?, TempRiseReference = ?, ExternalCirculation = ?, FirstTempRise = ?, BackpackPerformance = ?' +
          ' WHERE ID = ?'
          addSqlParams = [
            workflow.RatedPower,
            workflow.RatedVoltageHv,
            workflow.RatedVoltageLv,
            workflow.RatedCurrentHv,
            workflow.RatedCurrentLv,
            workflow.No,
            workflow.Date,
            workflow.CAL,
            workflow.Type,
            workflow.Phase,
            workflow.Frequency,
            workflow.CONNSymbol,
            workflow.CoolingType,
            workflow.Location,
            workflow.InsulationLevel,
            workflow.InsulationClass,
            workflow.CoreTempRise,
            workflow.HWTempRise,
            workflow.LWTempRise,
            workflow.YWTempRise,
            workflow.SoundLevel,
            workflow.PartialDischarge,
            workflow.TecnicalStandard,
            workflow.ResistanceAO,
            workflow.ResistanceBO,
            workflow.ResistanceCO,
            workflow.Operator,
            workflow.ProtectionDegree,
            workflow.FirstOrderNo,
            workflow.ResistanceHW,
            workflow.ResistanceLW,
            workflow.LoadLosses75S,
            workflow.LoadLosses75D,
            workflow.LoadLosses145S,
            workflow.LoadLosses145D,
            workflow.NoLoadLossesS,
            workflow.NoLoadLossesD,
            workflow.TotalLosses75S,
            workflow.TotalLosses75D,
            workflow.TotalLosses145S,
            workflow.TotalLosses145D,
            workflow.ImpedanceS,
            workflow.ImpedanceD,
            workflow.NoLoadCurrentS,
            workflow.NoLoadCurrentD,
            workflow.RatedVoltageInterval,
            workflow.Remark,
            workflow.RefTemperature,
            workflow.WorkflowType,
            workflow.FatalMark,
            workflow.HVMaterial,
            workflow.LVMaterial,
            workflow.SoundPowerLevel,
            workflow.RatedPower1,
            workflow.RatedPower2,
            workflow.RatedVoltageYv,
            workflow.RatedCurrentYv,
            workflow.ResistanceAO2,
            workflow.ResistanceBO2,
            workflow.ResistanceCO2,
            workflow.ResistanceYW,
            workflow.ImpedanceYS,
            workflow.Coolant,
            workflow.FanMode,
            workflow.Flow,
            workflow.K2,
            workflow.BackpackPower,
            workflow.TempRiseReference,
            workflow.ExternalCirculation,
            workflow.FirstTempRise,
            workflow.BackpackPerformance,
            workflow.ID
          ]
        }
        connection.query(addSql, addSqlParams, function (err: MysqlError | null, result: OkPacket) {
          connection.release()
          if (err) {
            reject(err)
            return
          }
          resolve(result)
        })
      })
      .catch((e) => logger.error('fail to update or insert workflow', e))
  })
}

function updateComonTempRiseFields(workflow: WorkflowDef): Promise<OkPacket> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection: PoolConnection) => {
        let addSql =
          'UPDATE workflow SET ' +
          'TempRiseTestingVoltage = ?, ' +
          'TempRiseTestingCurrent = ?, ' +
          'TempRiseHVCorrectionFactor = ?, ' +
          'TempRiseLVCorrectionFactor = ?, ' +
          'TempRiseRelativeTo = ? ' +
          ' WHERE ID = ?'
          let addSqlParams = [
          workflow.TempRiseTestingVoltage,
          workflow.TempRiseTestingCurrent,
          workflow.TempRiseHVCorrectionFactor,
          workflow.TempRiseLVCorrectionFactor,
          workflow.TempRiseRelativeTo,
          workflow.ID
        ]

        connection.query(addSql, addSqlParams, function (err: MysqlError | null, result: OkPacket) {
          connection.release()
          if (err) {
            reject(err)
            return
          }
          resolve(result)
        })
      })
      .catch((e) => logger.error('fail to update or update workflow', e))
  })
}

function remove(id: string): Promise<OkPacket> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection: PoolConnection) => {
        const sqlRemoveWorkflow = 'DELETE FROM workflow WHERE ID = ?;'

        connection.query(sqlRemoveWorkflow, id, (error: MysqlError, results: any) => {
          if (error) {
            logger.error(`fail to remove workflow, ${JSON.stringify(error)}`)
            reject(error)
          } else {
            resolve(results)
          }
        })
      })
      .catch((err) => logger.error(`fail to create connection, ${err}`))
  })
}

function count(key?: string): Promise<number> {
  return new Promise((resolve, reject) => {
    getConnectionAsync()
      .then((connection: PoolConnection) => {
        let sql = 'SELECT count(*) as COUNT FROM workflow'
        if (key != null && key.length > 0) sql += ' WHERE ' + key
        connection.query(sql, (error: MysqlError | null, results: any) => {
          connection.release()
          if (error) {
            reject(error)
            return
          }
          resolve(results[0].COUNT)
        })
      })
      .catch((e) => logger.error('fail to count workflow', e))
  })
}

export default {
  query,
  update,
  remove,
  count,
  updateId,
  updateComonTempRiseFields
}
