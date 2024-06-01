<template>
  <el-dialog v-model="dialogTableVisible" title="结果预览" width="800px">
    <el-table :data="filteredPreviewData" border stripe size="small">
      <el-table-column property="fieldName" label="测量项目" width="200"></el-table-column>
      <el-table-column property="fieldValue" label="测量数据" width="120"></el-table-column>
      <el-table-column property="standardValue" label="标准值" width="120"></el-table-column>
      <el-table-column property="deviation" label="偏差" width="120"></el-table-column>
      <el-table-column label="结论">
        <template #default="scope">
          <template v-if="scope.row.conclusion != null">
            <el-tag v-if="scope.row.conclusion" type="success">合格</el-tag>
            <el-tag v-else type="danger">不合格</el-tag>
          </template>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script lang="ts">
  import { WorkflowDef } from '@renderer/types'
  import { floatFormat, getNumber, processIgnoreError, valueOfKey } from '@renderer/utils'
  import { DCResistance } from '@renderer/utils/bean/d-c-resistance'
  import { Induction } from '@renderer/utils/bean/induction'
  import { Insulation } from '@renderer/utils/bean/insulation'
  import { Load } from '@renderer/utils/bean/load'
  import { NoLoad } from '@renderer/utils/bean/no-load'
  import { PartialDischarge } from '@renderer/utils/bean/partial-discharge'
  import { Pressure } from '@renderer/utils/bean/pressure'
  import { VoltageRatio } from '@renderer/utils/bean/voltage-ratio'
  import { getLogger } from '@renderer/utils/logger'
  import { PreviewData, TestingReports } from '../../types'
  import { computed, defineComponent, ref } from 'vue'
  import { assignValueToReports, calculatePressureStandard } from '@renderer/utils/dataProcessor'

  export default defineComponent({
    props: {
      // workflow: {
      //   type: WorkflowDef
      // }
    },
    setup() {
      const logger = getLogger('DataPreviewCheckDialog')

      const previewData = ref<PreviewData[]>(null)

      const dialogTableVisible = ref(false)

      const isDlv = ref(false)

      const filteredPreviewData = computed(() => {
        return previewData.value.filter((v) => {
          return isDlv.value || !v.showOnlyDlv
        })
      })

      // 预览表格字段预设
      previewData.value = [
        { fieldName: '高压线电阻不平衡率(%)', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '低压相电阻不平衡率(%)', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        {
          fieldName: '低压1线电阻不平衡率(%)',
          fieldValue: 0,
          standardValue: 0,
          deviation: '-',
          conclusion: false,
          showOnlyDlv: true
        },
        {
          fieldName: '低压1相电阻不平衡率(%)',
          fieldValue: 0,
          standardValue: 0,
          deviation: '-',
          conclusion: false,
          showOnlyDlv: true
        },
        {
          fieldName: '低压2线电阻不平衡率(%)',
          fieldValue: 0,
          standardValue: 0,
          deviation: '-',
          conclusion: false,
          showOnlyDlv: true
        },
        {
          fieldName: '低压2相电阻不平衡率(%)',
          fieldValue: 0,
          standardValue: 0,
          deviation: '-',
          conclusion: false,
          showOnlyDlv: true
        },
        { fieldName: '电压比偏差(%)', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        // { fieldName: '连接组别', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '绝缘电阻', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '外施耐压', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '感应耐压', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '空载损耗', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '空载电流', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '负载损耗', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '负载阻抗', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '局放', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false },
        { fieldName: '总损耗', fieldValue: 0, standardValue: 0, deviation: '-', conclusion: false }
      ]

      // 预览表格字段索引，用于给字段赋值
      enum Index {
        idHVNoBalanceRate,
        idLVNoBalanceRate,
        idLVLineNoBalanceRate1,
        idLVNoBalanceRate1,
        idLVLineNoBalanceRate2,
        idLVNoBalanceRate2,
        idVoltageRatioDeviation,
        // idCONNSymbol,
        idInsulationResistance,
        idWSPressure,
        idGYPressure,
        idNoLoadLoss,
        idNoLoadCurrent,
        idLoadLoss,
        idLoadImpedance,
        idPartialDischarge,
        idLossSum
      }

      const showDialog = async (workflow: WorkflowDef) => {
        isDlv.value = workflow.WorkflowType == '双低压'
        // workflow.RatedPower1 != null &&
        // workflow.RatedPower1 === workflow.RatedPower2 &&
        console.log('isDlv', isDlv.value)

        const id = workflow.ID
        const dcResistanceList = await DCResistance.getByWorkflowId(id)
        const voltageRatioList = await VoltageRatio.getByWorkflowId(id)
        const insulationList = await Insulation.getByWorkflowId(id)
        const pressureList = await Pressure.getByWorkflowId(id)
        const inductionList = await Induction.getByWorkflowId(id)
        const noLoadList = await NoLoad.getByWorkflowId(id)
        const loadList = await Load.getByWorkflowId(id)
        const partialDischargeList = await PartialDischarge.getByWorkflowId(id)

        const reports = {
          dcResistance: dcResistanceList != null && dcResistanceList.length >= 0 ? dcResistanceList[0] : null,
          insulation: insulationList != null ? insulationList[0] : null,
          induction: inductionList != null ? inductionList[0] : null,
          load: loadList != null ? loadList[0] : null,
          noLoad: noLoadList != null ? noLoadList[0] : null,
          partialDischarge: partialDischargeList != null ? partialDischargeList[0] : null,
          voltageRatio: voltageRatioList != null ? voltageRatioList[0] : null,
          pressure: pressureList != null ? pressureList[0] : null,
          workflow
        } as TestingReports
        assignValueToReports(reports)

        for (const data of previewData.value) {
          data.fieldValue = '-'
          data.standardValue = '-'
          data.deviation = '-'
          data.conclusion = true
        }

        // 高压线电阻不平衡率(%)  低压相电阻不平衡率(%)
        previewData.value[Index.idHVNoBalanceRate].standardValue = '2%'
        previewData.value[Index.idLVNoBalanceRate].standardValue = '4%'
        let viewData = null as PreviewData
        try {
          if (reports.dcResistance != null) {
            const value = reports.dcResistance
            let viewData = previewData.value[Index.idHVNoBalanceRate]
            viewData.fieldValue = value.bbhch + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhch)
              viewData.conclusion = v <= 2
            })

            viewData = previewData.value[Index.idLVNoBalanceRate]
            viewData.fieldValue = value.bbhcl1 + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhcl1)
              viewData.conclusion = v <= 4
            })
          }
        } catch (err) {
          logger.error(err)
        }

        // 低压1线电阻不平衡率(%)  低压1相电阻不平衡率(%) 低压2线电阻不平衡率(%)  低压2相电阻不平衡率(%)
        previewData.value[Index.idLVLineNoBalanceRate1].standardValue = '2%'
        previewData.value[Index.idLVNoBalanceRate1].standardValue = '4%'
        previewData.value[Index.idLVLineNoBalanceRate2].standardValue = '2%'
        previewData.value[Index.idLVNoBalanceRate2].standardValue = '4%'
        try {
          if (reports.dcResistance != null) {
            const value = reports.dcResistance
            let viewData = previewData.value[Index.idLVLineNoBalanceRate1]
            viewData.fieldValue = value.bbhcl + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhcl)
              viewData.conclusion = v <= 2
            })

            viewData = previewData.value[Index.idLVNoBalanceRate1]
            viewData.fieldValue = value.bbhcl1 + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhcl1)
              viewData.conclusion = v <= 4
            })

            viewData = previewData.value[Index.idLVLineNoBalanceRate2]
            viewData.fieldValue = value.bbhcl_2 + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhcl_2)
              viewData.conclusion = v <= 2
            })

            viewData = previewData.value[Index.idLVNoBalanceRate2]
            viewData.fieldValue = value.bbhcl1_2 + '%'
            processIgnoreError(() => {
              const v = parseFloat(value.bbhcl1_2)
              viewData.conclusion = v <= 4
            })
          }
        } catch (err) {
          logger.error(err)
        }

        // 电压比偏差(%)
        viewData = previewData.value[Index.idVoltageRatioDeviation]
        try {
          let range = 0.5
          const v = parseFloat(workflow.ImpedanceS) * 0.1
          if (v < 0.5) {
            range = v
          }
          viewData.standardValue = '±' + range

          if (reports.voltageRatio != null) {
            const value = reports.voltageRatio

            // WCA1-9 WCB1-9 WCC1-9
            let keys = []
            for (let i = 1; i <= 9; i++) {
              keys.push('wca' + i)
              keys.push('wcb' + i)
              keys.push('wcc' + i)
            }
            let maxValue = 0
            for (const key of keys) {
              const v = valueOfKey(value, key)
              if (v && v != '') {
                const vv = parseFloat(v)
                if (Math.abs(vv) > Math.abs(maxValue)) maxValue = vv
              }
            }
            viewData.fieldValue = maxValue
            viewData.conclusion = Math.abs(maxValue) <= range
          }
        } catch (err) {
          logger.error(err)
        }

        // 绝缘电阻
        viewData = previewData.value[Index.idInsulationResistance]
        viewData.standardValue = '2000 / 2000 / 2000 / 200'
        try {
          if (reports.insulation != null) {
            const value = reports.insulation
            viewData.fieldValue = value.jyhl + ' / ' + value.jylh + ' / ' + value.jylh2 + ' / ' + value.jytx
            viewData.conclusion =
              value.jyjl1 === 'PASS' && value.jyjl2 === 'PASS' && value.jyjl3 === 'PASS' && value.jyjl4 === 'PASS'
          }
        } catch (err) {
          logger.error(err)
        }

        // 外施耐压
        viewData = previewData.value[Index.idWSPressure]
        try {
          const standard = calculatePressureStandard(workflow.InsulationLevel)
          viewData.standardValue = standard?.hv + ' / ' + standard?.lv
          if (reports.pressure != null) {
            const value = reports.pressure
            // NYHL/NYLH
            viewData.fieldValue = value.nyhl + ' / ' + value.nylh
            viewData.conclusion = value.nyjl1 === 'PASS' && value.nyjl2 === 'PASS'
          }
        } catch (err) {
          logger.error(err)
        }

        // 感应耐压
        viewData = previewData.value[Index.idGYPressure]
        try {
          const standard = parseFloat(workflow.RatedVoltageLv) * 2
          viewData.standardValue = standard
          if (reports.induction != null) {
            const value = reports.induction
            viewData.fieldValue = value.gydy
            viewData.conclusion = parseFloat(value.gydy) >= standard
          }
        } catch (err) {
          logger.error(err)
        }

        // 空载损耗\空载电流
        try {
          if (reports.noLoad != null) {
            const value = reports.noLoad
            // 空载损耗
            viewData = previewData.value[Index.idNoLoadLoss]
            viewData.fieldValue = value.kpj
            viewData.deviation = value.ksyd
            viewData.standardValue = value.ksbz
            const ksbz = value.ksbz
            // KSYD判断合格依据：KSBZ有<或者<=号的，KSYD大于+0%不合格；
            // KSBZ只有数值的标准+15%，KPJ大于不合格;如果KSBZ没有值不计算不判断合格不合格
            if (ksbz == null || ksbz.length === 0) {
              viewData.conclusion = null
            } else if (
              ksbz.indexOf('<') >= 0 ||
              ksbz.indexOf('<=') >= 0 ||
              ksbz.indexOf('≦') >= 0 ||
              ksbz.indexOf('≤') >= 0
            ) {
              viewData.conclusion = parseFloat(value.ksyd) <= 0
            } else {
              viewData.conclusion = parseFloat(value.kpj) <= parseFloat(ksbz) * 1.15
            }

            // 空载电流
            viewData = previewData.value[Index.idNoLoadCurrent]
            viewData.fieldValue = value.kio
            viewData.standardValue = value.iobz
            viewData.deviation = value.dlyd
            const iobz = value.iobz
            // IOBZ没有值不判断合格不合格；
            // IOBZ只有数值的标准+30%，DLYD大于不合格；IOBZ有<或者<=的，DLYD大于+0%不合格
            if (iobz == null || iobz.length == 0) {
              viewData.conclusion = null
            } else if (
              iobz.indexOf('<') >= 0 ||
              iobz.indexOf('<=') >= 0 ||
              iobz.indexOf('≦') >= 0 ||
              iobz.indexOf('≤') >= 0
            ) {
              viewData.conclusion = parseFloat(value.dlyd) <= parseFloat(iobz) * 1.3
            } else {
              viewData.conclusion = parseFloat(value.dlyd) <= 0
            }
          }
        } catch (err) {
          logger.error(err)
        }

        // 负载损耗
        viewData = previewData.value[Index.idLoadLoss]
        try {
          if (reports.load != null) {
            const value = reports.load
            viewData.fieldValue = value.fpj2
            viewData.standardValue = value.fsbz
            viewData.deviation = value.fsyd
            const fsbz = value.fsbz
            // FSYD判断合格依据：FSBZ有<或者<=号的，FSYD大于+0%不合格；
            // FSBZ只有数值的标准+15%，FSYD大于不合格;如果FSBZ没有值不计算不判断合格不合格
            if (fsbz == null || fsbz.length == 0) {
              viewData.conclusion = null
            } else if (
              fsbz.indexOf('<') >= 0 ||
              fsbz.indexOf('<=') >= 0 ||
              fsbz.indexOf('≦') >= 0 ||
              fsbz.indexOf('≤') >= 0
            ) {
              viewData.conclusion = parseFloat(value.fsyd) <= 0
            } else {
              viewData.conclusion = parseFloat(value.fpj2) <= parseFloat(fsbz) * 1.15
            }
          }
        } catch (err) {
          logger.error(err)
        }

        // 负载阻抗
        viewData = previewData.value[Index.idLoadImpedance]
        try {
          if (reports.load != null) {
            const value = reports.load
            viewData.standardValue = value.zkbz
            viewData.fieldValue = value.fuk
            viewData.deviation = value.dyyd
            const zkbz = value.zkbz
            // 负载试验阻抗电压余度——ZKBZ为空不进行判断，ZKBZ数值小于10时则DYYD在±10%范围内判断合格，
            // ZKBZ数值大于10时则DYYD在±7.5%范围内判断合格，ZKBZ数值有小于号时则DYYD在＜0%范围内判断合格，
            // 如果ZKBZ是个区间（如6~7）的，DYYD超过这个区间不合格
            if (zkbz == null || zkbz.length === 0) {
              viewData.conclusion = null
            } else {
              const v = parseFloat(value.fuk)
              if (zkbz.indexOf('~') >= 0 || zkbz.indexOf('-') >= 0) {
                const ranges = zkbz.indexOf('~') >= 0 ? zkbz.split('~') : zkbz.split('-')
                const rangeFrom = parseFloat(ranges[0])
                const rangeTo = parseFloat(ranges[1])
                viewData.conclusion = v >= rangeFrom && v <= rangeTo
              } else if (parseFloat(zkbz) < 10) {
                let bz = parseFloat(zkbz)
                viewData.conclusion = v <= bz * 1.1 && v >= bz * 0.9
              } else {
                let bz = parseFloat(zkbz)
                viewData.conclusion = v <= bz * 1.075 && v >= bz * (1 - 0.075)
              }
            }
          }
        } catch (err) {
          logger.error(err)
        }

        // 局放
        viewData = previewData.value[Index.idPartialDischarge]
        try {
          if (reports.partialDischarge != null) {
            const value = reports.partialDischarge
            viewData.standardValue = value.jfbz
            viewData.fieldValue = value.pca2 + ' / ' + value.pcb2 + ' / ' + value.pcc2
            viewData.conclusion = value.jfjl
          }
        } catch (err) {
          logger.error(err)
        }

        // 总损耗
        viewData = previewData.value[Index.idLossSum]
        try {
          const zsh = workflow.RefTemperature.indexOf('75') < 0 ? workflow.TotalLosses145S : workflow.TotalLosses75S
          viewData.standardValue = zsh
          if (reports.noLoad != null && reports.load != null) {
            const valueNoLoad = reports.noLoad
            const valueLoad = reports.load
            const totalLoss = parseFloat(valueNoLoad.kpj) + parseFloat(valueLoad.fpj2)
            viewData.fieldValue = totalLoss
            // ((KPJ+FPJ2)/ZSH-1)*100
            const deviation = ((parseFloat(valueNoLoad.kpj) + parseFloat(valueLoad.fpj2)) / getNumber(zsh) - 1) * 100
            viewData.deviation = floatFormat(deviation, 2)
            // 判断合格依据：ZSH有<或者<=号的，偏差大于+0%不合格；
            // ZSH只有数值的标准+10%，偏差大于不合格;如果ZSH没有值不计算不判断合格不合格
            if (zsh == null || zsh.length == 0) {
              viewData.conclusion = null
            } else if (
              zsh.indexOf('<') >= 0 ||
              zsh.indexOf('<=') >= 0 ||
              zsh.indexOf('≦') >= 0 ||
              zsh.indexOf('≤') >= 0
            ) {
              viewData.conclusion = deviation <= 0
            } else {
              viewData.conclusion = totalLoss <= getNumber(zsh) * 1.1
            }
          }
        } catch (err) {
          logger.error(err)
        }

        // logger.info(`previewData: ${JSON.stringify(previewData)}`)`

        dialogTableVisible.value = true
      }

      return {
        previewData,
        filteredPreviewData,
        dialogTableVisible,

        showDialog
      }
    }
  })
</script>

<style></style>
