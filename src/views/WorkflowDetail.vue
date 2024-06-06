<template>
  <div class="m-container">
    <bean-detail-head :title="title" @onSubmit="submit" @switchEdit="enableEdit" @goBack="goBack"></bean-detail-head>

    <div v-if="workflow != null" class="border-box">
      <el-form
        label-position="right"
        label-width="180px"
        :model="workflow"
        class="m-font-default"
        size="default"
        :disabled="!editable"
      >
        <el-row :gutter="4">
          <el-col :span="span">
            <el-form-item label="工作令编号" required>
              <el-input v-model="workflow.ID" :disabled="!isImport">
                <template v-if="!isImport" #append>
                  <el-button icon="Setting" @click="dialogVisible = true"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="工作令类型" required>
              <el-select v-model="workflow.WorkflowType" disabled>
                <el-option
                  v-for="type in workflowTypes"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="额定容量">
              <el-input v-model="workflow.RatedPower" />
            </el-form-item>
          </el-col>

          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="低压侧1额定容量">
              <el-input v-model="workflow.RatedPower1" />
            </el-form-item>
          </el-col>

          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="低压侧2额定容量">
              <el-input v-model="workflow.RatedPower2" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="分接">
              <el-input v-model="workflow.RatedVoltageInterval" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="高压侧额定电压">
              <el-input v-model="workflow.RatedVoltageHv" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? '低压侧1额定电压' : '低压侧额定电压'">
              <el-input v-model="workflow.RatedVoltageLv" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="低压侧2额定电压">
              <el-input v-model="workflow.RatedVoltageYv" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="高压侧额定电流">
              <el-input v-model="workflow.RatedCurrentHv" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? '低压侧1额定电流' : '低压侧额定电流'">
              <el-input v-model="workflow.RatedCurrentLv" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="低压侧2额定电流">
              <el-input v-model="workflow.RatedCurrentYv" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="图号">
              <el-input v-model="workflow.No" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="试验日期">
              <el-input v-model="workflow.Date" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="计算单号">
              <el-input v-model="workflow.CAL" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="型号">
              <el-input v-model="workflow.Type" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="相数">
              <el-input v-model="workflow.Phase" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="频率">
              <el-input v-model="workflow.Frequency" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="联结组别">
              <el-input v-model="workflow.CONNSymbol" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="冷却方式">
              <el-input v-model="workflow.CoolingType" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="使用条件">
              <el-input v-model="workflow.Location" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="绝缘水平">
              <el-input v-model="workflow.InsulationLevel" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="绝缘等级">
              <el-input v-model="workflow.InsulationClass" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="铁芯温升(K)">
              <el-input v-model="workflow.CoreTempRise" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="高压线圈温升(K)">
              <el-input v-model="workflow.HWTempRise" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="低压线圈温升(K)">
              <el-input v-model="workflow.LWTempRise" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="变压器噪声(dB)">
              <el-input v-model="workflow.SoundLevel" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="局放(pc)">
              <el-input v-model="workflow.PartialDischarge" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="参考标准">
              <el-input v-model="workflow.TecnicalStandard" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="防护等级">
              <el-input v-model="workflow.ProtectionDegree" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="图号的首次工作令">
              <el-input v-model="workflow.FirstOrderNo" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="参考温度">
              <el-input v-model="workflow.RefTemperature" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="75°C时高压线圈电阻(Ω)">
              <el-input v-model="workflow.ResistanceHW" />
            </el-form-item>
          </el-col>

          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="75°C时低压1线圈电阻(Ω)">
              <el-input v-model="workflow.ResistanceYW" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item
              :label="workflow.WorkflowType === '双低压' ? '75°C时低压2线圈电阻(Ω)' : '75°C时低压线圈电阻(Ω)'"
            >
              <el-input v-model="workflow.ResistanceLW" />
            </el-form-item>
          </el-col>

          <el-col v-if="!show145TempValue" :span="span">
            <el-form-item label="75°C负载损耗(W)">
              <el-input v-model="workflow.LoadLosses75S" />
            </el-form-item>
          </el-col>

          <el-col v-else :span="span">
            <el-form-item :label="workflow.RefTemperature + '负载损耗(W)'">
              <el-input v-model="workflow.LoadLosses145S" />
            </el-form-item>
          </el-col>

          <el-col v-if="!show145TempValue" :span="span">
            <el-form-item label="75°C总损耗(W)">
              <el-input v-model="workflow.TotalLosses75S" />
            </el-form-item>
          </el-col>

          <el-col v-else :span="span">
            <el-form-item :label="workflow.RefTemperature + '总损耗(W)'">
              <el-input v-model="workflow.TotalLosses145S" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="空载损耗(W)">
              <el-input v-model="workflow.NoLoadLossesS" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? '低压1阻抗(%)' : '阻抗(%)'">
              <el-input v-model="workflow.ImpedanceS" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="低压2阻抗(%)">
              <el-input v-model="workflow.ImpedanceYS" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item label="空载电流(%)">
              <el-input v-model="workflow.NoLoadCurrentS" />
            </el-form-item>
          </el-col>

          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? 'AO1结构电阻(Ω)' : 'AO结构电阻(Ω)'">
              <el-input v-model="workflow.ResistanceAO" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? 'BO1结构电阻(Ω)' : 'BO结构电阻(Ω)'">
              <el-input v-model="workflow.ResistanceBO" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item :label="workflow.WorkflowType === '双低压' ? 'CO1结构电阻(Ω)' : 'CO结构电阻(Ω)'">
              <el-input v-model="workflow.ResistanceCO" />
            </el-form-item>
          </el-col>

          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="AO2结构电阻(Ω)">
              <el-input v-model="workflow.ResistanceAO2" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="BO2结构电阻(Ω)">
              <el-input v-model="workflow.ResistanceBO2" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '双低压'" :span="span">
            <el-form-item label="CO2结构电阻(Ω)">
              <el-input v-model="workflow.ResistanceCO2" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="冷却剂">
              <el-input v-model="workflow.Coolant" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="风机模式">
              <el-input v-model="workflow.FanMode" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="流量(m3/h)">
              <el-input v-model="workflow.Flow" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="K2值">
              <el-input v-model="workflow.K2" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="背包功率">
              <el-input v-model="workflow.BackpackPower" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="温升参考">
              <el-input v-model="workflow.TempRiseReference" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="外循环">
              <el-input v-model="workflow.ExternalCirculation" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="首台温升">
              <el-input v-model="workflow.FirstTempRise" />
            </el-form-item>
          </el-col>
          <el-col v-if="workflow.WorkflowType === '水冷产品'" :span="span">
            <el-form-item label="背包性能">
              <el-input v-model="workflow.BackpackPerformance" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="备注">
              <el-input v-model="workflow.Remark" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="操作员">
              <el-input v-model="workflow.Operator" />
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="高压材质" required>
              <el-select v-model="workflow.HVMaterial">
                <el-option key="Cu" label="Cu" value="Cu"></el-option>
                <el-option key="Al" label="Al" value="Al"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="低压材质" required>
              <el-select v-model="workflow.LVMaterial">
                <el-option key="Cu" label="Cu" value="Cu"></el-option>
                <el-option key="Al" label="Al" value="Al"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="span">
            <el-form-item label="是否Sound Power Level">
              <el-switch v-model="workflow.SoundPowerLevel"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <el-dialog v-model="dialogVisible" title="更改工作令编号" width="400px">
      <el-form>
        <el-form-item label="工作令编号">
          <el-input v-model="workflowIdFodModify"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
  import WorkflowDbOp from '../utils/database/workflow-db-op'
  import { computed, defineComponent, onMounted, onUnmounted, ref } from 'vue'
  import { useStore } from 'vuex'
  import { useRouter } from 'vue-router'
  import { ElMessage, ElNotification } from 'element-plus'
  import BeanDetailHead from '@renderer/components/CommonlHeader.vue'
  import { getLogger } from '../utils/logger'
  import { dataFormat, getNumber } from '@renderer/utils'
  import { MysqlError, OkPacket } from 'mysql'
  import { WorkflowDef } from '@renderer/types'
  import { generateDefaultTestingTable } from '@renderer/utils/dataProcessor'

  export default defineComponent({
    name: 'WorkflowDetail',
    components: { BeanDetailHead },
    setup() {
      const logger = getLogger('workflow-detail')
      const workflow = ref<WorkflowDef | null>(null)
      const isImport = ref<boolean>(false)
      const span = ref<number>(12)
      const editable = ref<boolean>(false)
      const workflowTypes = ref([
        { value: '常规产品', label: '常规产品' },
        { value: '高压串并联', label: '高压串并联' },
        { value: '双低压', label: '双低压' },
        { value: '水冷产品', label: '水冷产品' },
      ])
      const dialogVisible = ref(false)
      const router = useRouter()

      const store = useStore()

      const show145TempValue = computed(() => {
        const w = workflow.value
        if (w == null || w.RefTemperature == null) {
          return false
        }
        return getNumber(w.RefTemperature) != 75
      })
      const status = computed(() => {
        return isImport.value ? '导入' : '更新'
      })

      const title = computed(() => {
        return '工作令-' + status.value
      })

      const goBack = function () {
        router.push('/')
      }
      const enableEdit = function () {
        editable.value = !editable.value
      }
      const submit = function () {
        console.log('submit workflow, key = ' + workflow.value.ID)
        if (workflow.value.ID === '') {
          ElMessage.error({
            message: '请输入正确的工作令编号'
          })
          return
        }
        WorkflowDbOp.update(workflow.value, isImport.value)
          .then((result: OkPacket) => {
            ElMessage.success({
              //   message: `数据${status.value}成功${isImport.value ? '，编号' + result.insertId : ''}`
              message: `数据${status.value}成功`
            })
            console.log('--------------------------INSERT----------------------------')
            // console.log('INSERT ID:',result.insertId);
            console.log('INSERT RESULT:\r\n', JSON.stringify(result))
            console.log('-----------------------------------------------------------------\n\n')

            generateDefaultTestingTable(workflow.value)

            setTimeout(() => {
              router.push('/')
            }, 1000)
          })
          .catch((err: MysqlError) => {
            logger.error('[INSERT ERROR] - ' + err.message)
            console.log(`${JSON.stringify(err)}`)
            let message: string
            let title = isImport.value ? '导入失败' : '更新失败'
            if (err.code === 'ER_DUP_ENTRY') {
              message = '<strong>工作令编号重复，请输入唯一的工作令编号</strong>'
            } else {
              if (err.code === 'WARN_DATA_TRUNCATED') {
                const regex = /'(.*?)'/g;
                let match = regex.exec(err.sqlMessage)
                console.log(match[0])
                message = `<strong>数据${status.value}失败，请重试</strong><br/><strong>错误码：</strong>${err.code}<br/><strong>错误信息：</strong>${match[0]}字段错误`
              } else
                message = `<strong>数据${status.value}失败，请重试</strong><br/><strong>错误码：</strong>${err.code}<br/><strong>错误信息：</strong>${err.sqlMessage}`
            }
            ElNotification({
              title,
              message,
              type: 'error',
              dangerouslyUseHTMLString: true,
              position: 'bottom-right'
            })
          })
      }
      const resizeSpan = () => {
        let formContainer = document.querySelector('.border-box')
        if (formContainer == null) {
          return
        }
        if (formContainer.clientWidth > 855) {
          span.value = 8
        } else if (formContainer.clientWidth > 680) {
          span.value = 12
        } else {
          span.value = 24
        }
      }

      const workflowIdFodModify = ref('')
      const handleConfirm = () => {
        console.log(`workflowIdFodModify = ${workflowIdFodModify.value}`)
        dialogVisible.value = false
        if (workflowIdFodModify.value !== workflow.value.ID && workflowIdFodModify.value.length > 0) {
          WorkflowDbOp.updateId(workflow.value, workflowIdFodModify.value)
            .then(() => {
              workflow.value.ID = workflowIdFodModify.value
              ElMessage.success('更新成功！')
            })
            .catch((err) => {
              logger.error(err)
              ElMessage.error('更新失败！')
            })
        }
      }

      onMounted(() => {
        workflow.value = store.getters.workflow
        isImport.value = store.getters.isImport
        console.log(workflow.value, isImport.value)
        console.log(workflow.value.ID)
        if (isImport.value) workflow.value.Date = dataFormat(new Date(), 'yyyy-MM-dd HH:mm:ss')
        editable.value = isImport.value
        setTimeout(() => {
          resizeSpan()
        }, 10)

        // 添加 resize 绑定事件
        window.addEventListener('resize', resizeSpan, false)
        // 工作令ID更改
        workflowIdFodModify.value = workflow.value.ID
      })

      onUnmounted(() => {
        window.removeEventListener('resize', resizeSpan)
      })

      return {
        workflow,
        workflowTypes,
        isImport,
        span,
        editable,
        title,
        goBack,
        enableEdit,
        submit,
        resizeSpan,
        workflowIdFodModify,
        dialogVisible,
        show145TempValue,
        handleConfirm
      }
    }
  })
</script>

<style></style>
