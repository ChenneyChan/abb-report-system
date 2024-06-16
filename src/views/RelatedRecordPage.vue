<template>
  <div class="m-container">
    <bean-detail-head :title="title" :edit="false" :submit="false" @goBack="goBack"></bean-detail-head>
    <div class="m-main">
      <div class="l-header">
        <div style="display: none">
          <el-radio-group v-model="recordTypeStr">
            <el-radio-button label="双绕组"></el-radio-button>
            <el-radio-button label="三绕组"></el-radio-button>
            <el-radio-button label="水冷产品"></el-radio-button>
          </el-radio-group>
        </div>

        <div>
          <el-button v-loading.fullscreen.lock="printing" element-loading-text="打印中..." type="primary"
            @click="(evt) => genReport('demo')">
            报告打印
          </el-button>

          <el-button v-loading.fullscreen.lock="printing" element-loading-text="打印中..." type="primary"
            @click="genSound">
            噪声报告打印
          </el-button>
          <!-- <export-dialog @onExportStart="genReport"></export-dialog> -->
        </div>
      </div>

      <el-tabs type="border-card">
        <el-tab-pane label="空载">
          <!--噪声 -->
          <voltage-current-panel :workflow_id="workflow_id" :record-type="recordType" testType="空载" />
        </el-tab-pane>
        <el-tab-pane label="负载">
          <!--噪声 -->
          <voltage-current-panel :workflow_id="workflow_id" :record-type="recordType" testType="负载" />
        </el-tab-pane>
        <el-tab-pane label="感应">
          <!--噪声 -->
          <voltage-current-panel :workflow_id="workflow_id" :record-type="recordType" testType="感应" />
        </el-tab-pane>
        <el-tab-pane label="常规温升">
          <common-temp-rise-panel :workflow_id="workflow_id" :record-type="recordType" />
        </el-tab-pane>
        <el-tab-pane label="电压比">
          <voltage-ratio-panel :workflow_id="workflow_id" :record-type="recordType" />
        </el-tab-pane>
        <el-tab-pane label="直流电阻">
          <!--直流电阻 -->
          <record-detail-panel title="直流电阻" :bean-field-def="dcResistanceFieldDef" :bean-data="dcResistance"
            :record-type="recordType" @onEditDone="onDCResistanceEditDone"></record-detail-panel>
        </el-tab-pane>
        <el-tab-pane label="绝缘">
          <!--绝缘 -->
          <record-detail-panel title="绝缘" :bean-field-def="insulationFieldDef" :bean-data="insulation"
            :record-type="recordType" @onEditDone="onInsulationEditDone"></record-detail-panel>
        </el-tab-pane>
        <el-tab-pane label="外施耐压">
          <!--外施耐压 -->
          <record-detail-panel title="外施耐压" :bean-field-def="pressureFieldDef" :bean-data="pressure"
            :record-type="recordType" @onEditDone="onPressureEditDone"></record-detail-panel>
        </el-tab-pane>
        <el-tab-pane label="局放">
          <!--局放 -->
          <record-detail-panel title="局放" :bean-field-def="partialDischargeFieldDef" :bean-data="partialDischarge"
            :record-type="recordType" @onEditDone="onPartialDischargeEditDone"></record-detail-panel>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts">
import { useRouter } from 'vue-router'
import { computed, defineComponent, onMounted, reactive, ref, toRefs } from 'vue'
import { useStore } from 'vuex'
import { ExperimentDataFieldDef, WorkflowDef } from '@renderer/types'
import BeanDetailHead from '@renderer/components/CommonlHeader.vue'
import RecordDetailPanel from '@renderer/components/RecordDetailPanel.vue'
import VoltageCurrentPanel from '@renderer/components/VoltageCurrentPanel.vue'
import CommonTempRisePanel from '@renderer/components/CommonTempRisePanel.vue'
import VoltageRatioPanel from '@renderer/components/VoltageRatioPanel.vue'
import { DCResistance, DCResistanceDef, DCResistanceFieldsDef } from '@renderer/utils/bean/d-c-resistance'
import {
  PartialDischarge,
  PartialDischargeDef,
  PartialDischargeFieldsDef
} from '@renderer/utils/bean/partial-discharge'
import { Noise, NoiseDef, NoiseFieldsDef } from '@renderer/utils/bean/noise'
import { Pressure, PressureDef, PressureFieldsDef } from '@renderer/utils/bean/pressure'
import { Insulation, InsulationDef, InsulationFieldsDef } from '@renderer/utils/bean/insulation'
import { getLogger } from '@renderer/utils/logger'
const { dialog } = require("@electron/remote")
import { ElMessage } from 'element-plus'
import { MysqlError, OkPacket } from 'mysql'
import { printWorkflow, printSound } from '@renderer/utils/printer'
import { SoundReport, TestingReports } from '../../types'
import { assignValueToReports, inductionConvert, loadConvert, noLoadConvert, voltageRatioConvert } from '@renderer/utils/dataProcessor'
import { VoltageCurrent } from '@renderer/utils/bean/voltage-current'
import { VoltageRatioNew } from '@renderer/utils/bean/voltage-ratio-new'

export default defineComponent({
  name: 'VoltageRatioDetail',
  components: { BeanDetailHead, RecordDetailPanel, VoltageCurrentPanel, CommonTempRisePanel, VoltageRatioPanel },
  setup() {
    const logger = getLogger('related-record-page')
    const state = reactive({
      dcResistanceFieldDef: null as ExperimentDataFieldDef[] | null,
      dcResistance: null as DCResistanceDef | null,

      partialDischargeFieldDef: null as ExperimentDataFieldDef[] | null,
      partialDischarge: null as PartialDischargeDef | null,

      noiseFieldDef: null as ExperimentDataFieldDef[] | null,
      noise: null as NoiseDef | null,

      pressureFieldDef: null as ExperimentDataFieldDef[] | null,
      pressure: null as PressureDef | null,

      insulationFieldDef: null as ExperimentDataFieldDef[] | null,
      insulation: null as InsulationDef | null,

      import: false,
      editable: false
    })

    const recordTypeStr = ref('双绕组')
    const workflow_id = ref("")

    const router = useRouter()
    const store = useStore()
    const printing = ref(false)

    let workflow = null as WorkflowDef | null

    const goBack = () => {
      router.push('/')
    }

    const preProcess = async () => {
      // todo add load noload voltageratio
      const voltageCurrentInfos = await VoltageCurrent.getByWorkflowId(workflow.ID)
      const voltageRatios = await VoltageRatioNew.getByWorkflowId(workflow.ID)
      let testingReports = {} as TestingReports
      testingReports.partialDischarge = state.partialDischarge
      testingReports.noLoad = noLoadConvert(voltageCurrentInfos, workflow)
      testingReports.load = loadConvert(voltageCurrentInfos, workflow)
      testingReports.dcResistance = state.dcResistance
      testingReports.voltageRatio = voltageRatioConvert(voltageRatios, workflow)
      testingReports.insulation = state.insulation
      testingReports.induction = inductionConvert(voltageCurrentInfos, workflow)
      testingReports.pressure = state.pressure
      testingReports.noise = state.noise
      testingReports.workflow = workflow

      assignValueToReports(testingReports)
    }

    onMounted(async () => {
      workflow = store.getters.workflowForRecords as WorkflowDef
      // console.log(`workflow: ${workflow}`)

      recordTypeStr.value = workflow.WorkflowType
      workflow_id.value = workflow.ID

      // 直流电阻 dcResistance
      try {
        const dcResistances = await DCResistance.getByWorkflowId(workflow.ID)
        if (dcResistances.length != 1) {
          state.dcResistance = new DCResistanceDef()
          state.dcResistance.workflow_id = workflow.ID
        } else state.dcResistance = dcResistances[0]
      } catch (e) {
        logger.error('dcResistance ', e)
        state.dcResistance = new DCResistanceDef()
        state.dcResistance.workflow_id = workflow.ID
      }
      state.dcResistanceFieldDef = DCResistanceFieldsDef

      // 局放 partialDischarge
      try {
        const partialDischarges = await PartialDischarge.getByWorkflowId(workflow.ID)
        if (partialDischarges.length != 1) {
          state.partialDischarge = new PartialDischargeDef()
          state.partialDischarge.workflow_id = workflow.ID
        } else state.partialDischarge = partialDischarges[0]
      } catch (e) {
        logger.error('partialDischarge ', e)
        state.partialDischarge = new PartialDischargeDef()
        state.partialDischarge.workflow_id = workflow.ID
      }
      state.partialDischargeFieldDef = PartialDischargeFieldsDef

      const voltageCurrentNewList = await VoltageCurrent.getByWorkflowId(workflow.ID)
      const voltageRatioNewList = await VoltageRatioNew.getByWorkflowId(workflow.ID)

      // // 噪声 noise
      // try {
      //   const noises = await Noise.getByWorkflowId(workflow.ID)
      //   if (noises.length != 1) {
      //     state.noise = new NoiseDef()
      //     state.noise.workflow_id = workflow.ID
      //   } else state.noise = noises[0]
      // } catch (e) {
      //   logger.error('noise ', e)
      //   state.noise = new NoiseDef()
      //   state.noise.workflow_id = workflow.ID
      // }
      // state.noiseFieldDef = NoiseFieldsDef

      // 耐压 pressure
      try {
        const pressures = await Pressure.getByWorkflowId(workflow.ID)
        if (pressures.length != 1) {
          state.pressure = new PressureDef()
          state.pressure.workflow_id = workflow.ID
        } else state.pressure = pressures[0]
      } catch (e) {
        logger.error('pressure ', e)
        state.pressure = new PressureDef()
        state.pressure.workflow_id = workflow.ID
      }
      state.pressureFieldDef = PressureFieldsDef

      // 绝缘 insulation
      try {
        const insulations = await Insulation.getByWorkflowId(workflow.ID)
        if (insulations.length != 1) {
          state.insulation = new InsulationDef()
          state.insulation.workflow_id = workflow.ID
        } else state.insulation = insulations[0]
      } catch (e) {
        logger.error('insulation ', e)
        state.insulation = new InsulationDef()
        state.insulation.workflow_id = workflow.ID
      }
      state.insulationFieldDef = InsulationFieldsDef

      preProcess()
    })

    const title = computed(() => {
      let status = state.import ? '导入' : '更新'
      return '电力试验数据-' + status
    })

    const insertCallback = (err: MysqlError | null, result?: OkPacket) => {
      if (err) {
        ElMessage.error('提交失败，请重试')
        logger.error(err)
      } else {
        console.log(`result.insertId = ${result.insertId}`)
        ElMessage.success('提交成功！')
      }
    }

    const onDCResistanceEditDone = async (value) => {
      state.dcResistance = value
      let update = true
      try {
        const items = await DCResistance.getByWorkflowId(workflow.ID)
        if (items.length != 1) {
          update = false
        }
      } catch (e) {
        update = false
      }
      if (update) {
        DCResistance.updateDb(state.dcResistance, insertCallback)
      } else {
        DCResistance.insertDb(state.dcResistance, insertCallback)
      }
    }

    const onInsulationEditDone = async (value) => {
      state.insulation = value
      let update = true
      try {
        const items = await Insulation.getByWorkflowId(workflow.ID)
        if (items.length != 1) {
          update = false
        }
      } catch (e) {
        update = false
      }
      if (update) {
        Insulation.updateDb(state.insulation, insertCallback)
      } else {
        Insulation.insertDb(state.insulation, insertCallback)
      }
    }

    const onPressureEditDone = async (value) => {
      state.pressure = value
      let update = true
      try {
        const items = await Pressure.getByWorkflowId(workflow.ID)
        if (items.length != 1) {
          update = false
        }
      } catch (e) {
        update = false
      }
      if (update) {
        Pressure.updateDb(state.pressure, insertCallback)
      } else {
        Pressure.insertDb(state.pressure, insertCallback)
      }
    }

    const onNoiseEditDone = async (value) => {
      state.noise = value
      let update = true
      try {
        const items = await Noise.getByWorkflowId(workflow.ID)
        if (items.length != 1) {
          update = false
        }
      } catch (e) {
        update = false
      }
      if (update) {
        Noise.updateDb(state.noise, insertCallback)
      } else {
        Noise.insertDb(state.noise, insertCallback)
      }
    }

    const onPartialDischargeEditDone = async (value) => {
      state.partialDischarge = value
      let update = true
      try {
        const items = await PartialDischarge.getByWorkflowId(workflow.ID)
        if (items.length != 1) {
          update = false
        }
      } catch (e) {
        update = false
      }
      if (update) {
        PartialDischarge.updateDb(state.partialDischarge, insertCallback)
      } else {
        PartialDischarge.insertDb(state.partialDischarge, insertCallback)
      }
    }

    const recordType = computed(() => {
      if (recordTypeStr.value === '双绕组' || recordTypeStr.value === '三绕组' || recordTypeStr.value === '水冷产品') {
        return 1
      } else if (recordTypeStr.value === '高压串并联') {
        return 2
      } else {
        return 3
      }
    })

    /**
     * 选择输出文件路径
     */
    const openDialog = async () => {
      const result = await dialog.showSaveDialog({
        // properties: ['openFile']
        title: '选择输出路径', // 对话框的标题
        defaultPath: '', // 默认的文件名字
        filters: [
          // {
          //   name: 'Excel',
          //   extensions: ['xls']
          // },
          {
            name: 'Excel',
            extensions: ['xlsx']
          }
        ],
        buttonLabel: '选择' // 自定义按钮文本显示内容
      })
      console.log(result)

      if (result.canceled) {
        return null
      }
      return result.filePath
    }

    const genReport = async (template: String) => {
      console.log('genReport ' + template)
      // const path = await openDialog()
      // console.log(path)
      // if (path !== null) {
      //   const eventData = {
      //     // template: '常规出厂试验报告模板.xls',
      //     template,
      //     outfile: path,
      //     values: {
      //       extractDate: new Date().toLocaleString(),
      //       values: [1, 2, 3, 4],
      //       name: 'Cheney'
      //     }
      //   } as ReportEventData

      printing.value = true
      await printWorkflow(workflow, (success: boolean) => {
        if (state.noise == null) {
          ElMessage.warning('噪声测试数据不存在！')
          return
        }
        printing.value = false
        if (success) {
          ElMessage.success({
            message: '报告生成成功！'
          })
        } else {
          ElMessage.error({
            message: '报告生成失败，请重试！'
          })
        }
      })
    }

    const genSound = () => {
      const data = {
        noise: state.noise,
        workflow: workflow
      } as SoundReport
      printing.value = true
      printSound(data, () => {
        printing.value = false
      })
    }

    return {
      ...toRefs(state),
      recordTypeStr,
      workflow_id,
      recordType,
      printing,
      goBack,
      genReport,
      genSound,
      onDCResistanceEditDone,
      onInsulationEditDone,
      onPressureEditDone,
      onNoiseEditDone,
      onPartialDischargeEditDone,
      title
    }
  }
})
</script>

<style lang="scss" scoped>
.form-box {
  display: flex;
  justify-content: space-between;
  flex-direction: row;
  flex-wrap: wrap;

  //display: grid;
  //grid-template-columns: repeat(auto-fill, 500px);
  //place-items: center center;
  //justify-items: center;
  //gap: 4px;

  //grid-template-columns: 1fr 1fr;
  //
  ////@media screen and (min-width: 500px) {
  ////  grid-template-columns: 1fr 1fr 1fr;
  ////}
  ////
  ////@media screen and (min-width: 800px) {
  ////  grid-template-columns: 1fr 1fr 1fr 1fr;
  ////}
}

.l-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
}
</style>
