<template>
    <div class="m-data-header">
        <h2 style="width: 200px; display: inline-block">{{ title }}</h2>
        <div class="m-float-right">
            <el-button-group>
                <el-button type="success" icon="Refresh" @click="refresh">
                    刷新数据
                </el-button>
                <el-button v-if="!editable" type="warning" icon="Edit" @click="editable = !editable">
                    打开编辑
                </el-button>
                <el-button v-if="editable" type="success" icon="More" @click="editable = !editable">
                    编辑中
                </el-button>
                <el-button type="primary" icon="DocumentChecked" @click="submit">提交更新</el-button>
            </el-button-group>
        </div>
    </div>
    <div class="control-field">
        <el-text>试验项选择：</el-text>
        <el-select v-model="testingStatusValue" placeholder="Select" style="width: 120px; margin: 10px"
            @change="testingKeyChange">
            <el-option v-for="item in testingStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-text>试验次数：</el-text>
        <el-select v-model="testingIndexValue" placeholder="Select" style="width: 100px; margin: 10px"
            @change="testingKeyChange">
            <el-option v-for="item in testingIndexOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-text>冷却方式：</el-text>
        <el-select v-model="coolingModeValue" placeholder="Select" style="width: 100px; margin: 10px"
            @change="testingKeyChange">
            <el-option v-for="item in coolingModeOptions" :key="item.value" :label="item.value" :value="item.value" />
        </el-select>
        <el-button type="primary" @click="handleExportData" v-loading.fullscreen.lock="printing"
            element-loading-text="导出中...">导出温升试验报告</el-button>
        <el-button type="primary" @click="handleExportResistanceData" v-loading.fullscreen.lock="printing"
            element-loading-text="导出中...">导出热电阻过程数据</el-button>
        <el-divider />
        <el-text>试验过程选择：</el-text>
        <el-select v-model="testingPhaseValue" placeholder="Select" style="width: 140px; margin: 10px;"
            @change="testingKeyChange">
            <el-option v-for="item in testingPhaseOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
    </div>
    <el-divider />
    <div ref="formBox">
        <el-form label-position="right" label-width="200px" :model="currentTempRiseCommonInfo" class="m-font-default"
            size="default">
            <el-row :gutter="20">
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="试验电压(V)"
                        style="margin-bottom: 14px">
                        <el-input v-model="currentTempRiseCommonInfo.TempRiseTestingVoltage" :disabled="false"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="试验电流(A)"
                        style="margin-bottom: 14px">
                        <el-input v-model="currentTempRiseCommonInfo.TempRiseTestingCurrent" :disabled="false"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="高压校正系数"
                        style="margin-bottom: 14px">
                        <el-input v-model="currentTempRiseCommonInfo.TempRiseHVCorrectionFactor" :disabled="false"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="低压校正系数"
                        style="margin-bottom: 14px">
                        <el-input v-model="currentTempRiseCommonInfo.TempRiseLVCorrectionFactor" :disabled="false"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="相对于"
                        style="margin-bottom: 14px">
                        <el-input v-model="currentTempRiseCommonInfo.TempRiseRelativeTo" :disabled="false"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="备注"
                        style="margin-bottom: 14px">
                        <el-input v-model="tempRisePowerConfigRemark" :disabled="false" :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="热电阻测试人员"
                        style="margin-bottom: 14px">
                        <el-input v-model="tempRiseResistanceTester" :disabled="false" :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="热电阻测试时间"
                        style="margin-bottom: 14px">
                        <el-input v-model="tempRiseResistanceTestDate" :disabled="false" :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col v-if="coolingModeValue === 'AFWF'" :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="水冷设备"
                        style="margin-bottom: 14px">
                        <el-select v-model="currentTempRiseCommonInfo.CoolingEquipment" :disabled="!editable"
                            placeholder="请选择水冷设备" style="width: 100%">
                            <el-option :value="0" label="80kW水冷" />
                            <el-option :value="1" label="200kW水冷" />
                        </el-select>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <el-divider />
    </div>

    <div ref="formBox">
        <el-form label-position="right" label-width="200px" :model="tempRiseCoolResistance" class="m-font-default"
            size="default">
            <el-row :gutter="20">
                <el-col v-for="(field, index) in tempRiseCoolResistancebeanFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
                    (recordType === 2 && field.hv_spc_desc !== 'none') ||
                    (recordType === 3 && field.dlv_desc !== 'none')
                    " :key="index" :span="12" :lg="8">
                    <el-form-item
                        :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                        :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                        style="margin-bottom: 14px">
                        <el-input v-model="tempRiseCoolResistance[field.name]" :disabled="field.key || field.parent_key"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <el-divider />
    </div>

    <!-- <div ref="formBox" style="display: none;">
        <el-form label-position="right" label-width="200px" :model="config" class="m-font-default" size="default">
            <el-row :gutter="20">
                <el-col v-for="(field, index) in beanFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
                    (recordType === 2 && field.hv_spc_desc !== 'none') ||
                    (recordType === 3 && field.dlv_desc !== 'none')
                    " :key="index" :span="12" :lg="8">
                    <el-form-item
                        :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                        :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                        style="margin-bottom: 14px">
                        <el-input v-model="config[field.name]" :disabled="field.key || field.parent_key"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <el-divider />
    </div> -->

    <el-tabs type="border-card">
        <el-tab-pane label="温升过程数据">
            <div class="key-field">
                <el-table :data="recordData" style="width: 100%" @row-dblclick="tempRiseRecordRowDClock"
                    @selection-change="handleVolvateCurrentInfoSelectionChange">
                    <el-table-column type="selection" width="55" />
                    <el-table-column prop="Timestamp" label="时间戳" width="100" :formatter="timestampformatter" />
                    <el-table-column label="电压（V）" v-if="tempTestMode === 'COMMON'">
                        <el-table-column prop="ua" label="Uab" :width="fieldWidth" />
                        <el-table-column prop="ub" label="Ubc" :width="fieldWidth" />
                        <el-table-column prop="uc" label="Uca" :width="fieldWidth" />
                        <el-table-column prop="u3" label="U平均" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column label="电流（A）" v-if="tempTestMode === 'COMMON'">
                        <el-table-column prop="ia" label="Ia" :width="fieldWidth" />
                        <el-table-column prop="ib" label="Ib" :width="fieldWidth" />
                        <el-table-column prop="ic" label="Ic" :width="fieldWidth" />
                        <el-table-column prop="i3" label="I平均" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column prop="u3" label="平均电压（V）" :width="fieldWidth"
                        v-if="tempTestMode === 'AFWF' || tempTestMode === 'AF_AIR'" />
                    <el-table-column prop="i3" label="平均电流（A）" :width="fieldWidth"
                        v-if="tempTestMode === 'AFWF' || tempTestMode === 'AF_AIR'" />
                    <el-table-column prop="p3" label="总损耗（W）" :width="fieldWidth" />
                    <el-table-column prop="fu" label="频率（Hz）" :width="fieldWidth" />
                    <el-table-column label="温度通道（℃）" v-if="isNewDb">
                        <el-table-column
                            v-for="ch in channelDefs"
                            :key="ch.roleKey"
                            :prop="ch.roleKey"
                            :label="ch.title || ch.roleName || ch.roleKey"
                            :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column label="绕组温度（℃）" v-if="!isNewDb">
                        <el-table-column prop="WindingATemperature" label="A" :width="fieldWidth" />
                        <el-table-column prop="WindingBTemperature" label="B" :width="fieldWidth" />
                        <el-table-column prop="WindingCTemperature" label="C" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column prop="CoreTemperature" label="铁心温度（℃）" :width="fieldWidth" v-if="!isNewDb" />
                    <el-table-column label="环境温度（℃）" v-if="tempTestMode === 'COMMON' && !isNewDb">
                        <el-table-column prop="AmbientATemperature" label="A" :width="fieldWidth" />
                        <el-table-column prop="AmbientBTemperature" label="B" :width="fieldWidth" />
                        <el-table-column prop="AmbientCTemperature" label="C" :width="fieldWidth" />
                        <el-table-column prop="AmbientDTemperature" label="D" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column label="罩壳出风口温度（℃）" v-if="(tempTestMode === 'AFWF' || tempTestMode === 'AF_AIR') && !isNewDb">
                        <el-table-column prop="Outlet1" label="1" :width="fieldWidth" />
                        <el-table-column prop="Outlet2" label="2" :width="fieldWidth" />
                        <el-table-column prop="Outlet3" label="3" :width="fieldWidth" />
                        <el-table-column prop="Outlet4" label="4" :width="fieldWidth" />
                        <el-table-column prop="Outlet5" label="5" :width="fieldWidth" />
                        <el-table-column prop="Outlet6" label="6" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column label="罩壳进风口温度（℃）" v-if="(tempTestMode === 'AFWF' || tempTestMode === 'AF_AIR') && !isNewDb">
                        <el-table-column prop="Inlet1" label="1" :width="fieldWidth" />
                        <el-table-column prop="Inlet2" label="2" :width="fieldWidth" />
                        <el-table-column prop="Inlet3" label="3" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column prop="TopTemperature" label="罩壳顶部温度（℃）" :width="fieldWidth"
                        v-if="(tempTestMode === 'AFWF' || tempTestMode === 'AF_AIR') && !isNewDb" />
                    <el-table-column label="冷却液进出口温度（℃）" v-if="tempTestMode === 'AFWF'">
                        <el-table-column prop="OutletWaterTemperature" label="出水" :width="fieldWidth" />
                        <el-table-column prop="InletWaterTemperature" label="回水" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column label="外循环出风口温度（℃）" v-if="tempTestMode === 'AFWF'">
                        <el-table-column prop="OutletAirTemperature1" label="1" :width="fieldWidth" />
                        <el-table-column prop="OutletAirTemperature2" label="2" :width="fieldWidth" />
                        <el-table-column prop="OutletAirTemperature3" label="3" :width="fieldWidth" />
                        <el-table-column prop="OutletAirTemperature4" label="4" :width="fieldWidth" />
                        <el-table-column prop="OutletAirTemperature5" label="5" :width="fieldWidth"
                            v-if="currentTempRiseCommonInfo.CoolingEquipment === 1" />
                        <el-table-column prop="OutletAirTemperature6" label="6" :width="fieldWidth"
                            v-if="currentTempRiseCommonInfo.CoolingEquipment === 1" />
                        <el-table-column prop="OutletAirTemperature7" label="7" :width="fieldWidth"
                            v-if="currentTempRiseCommonInfo.CoolingEquipment === 1" />
                        <el-table-column prop="OutletAirTemperature8" label="8" :width="fieldWidth"
                            v-if="currentTempRiseCommonInfo.CoolingEquipment === 1" />
                    </el-table-column>
                    <el-table-column label="外循环内部环境温度（℃）"
                        v-if="tempTestMode === 'AFWF' && currentTempRiseCommonInfo.CoolingEquipment === 0">
                        <el-table-column prop="AmbientTemperature1" label="1" :width="fieldWidth" />
                        <el-table-column prop="AmbientTemperature2" label="2" :width="fieldWidth" />
                    </el-table-column>
                    <el-table-column prop="AmbientTemperature1" label="外循环内部环境温度（℃）" :width="fieldWidth"
                        v-else-if="tempTestMode === 'AFWF' && currentTempRiseCommonInfo.CoolingEquipment === 1" />
                    <el-table-column prop="WaterFlowRate" label="冷却液流量（m3/h）" :width="fieldWidth"
                        v-if="tempTestMode === 'AFWF'" />
                </el-table>
            </div>
            <el-divider />
            <el-button type="warning" icon="Delete" @click="handleDeleteSelectionVolvateCurrentInfo()">
                删除所选数据
            </el-button>
        </el-tab-pane>

        <el-tab-pane :label="resistanceTitle">
            <div class="key-field">
                <el-table :data="resistanceData" style="width: 100%" @row-dblclick="tempRiseResistanceRowDClock">
                    <!-- <el-table-column :prop="field.name" :label="field.routine_desc" width="100" v-show="!field.key"  v-for="(field, index) in tempRiseTestResistanceFieldDef"/> -->
                    <el-table-column>
                        <el-table-column prop="SortIndex" label="序号" width="120" v-show="false" />
                        <el-table-column prop="CurrentTime" label="采集时间" width="120" />
                        <el-table-column prop="VoltageType" label="试验项" width="120" v-if="false"
                            :formatter="voltageTypeFormatter" />
                        <el-table-column prop="CurrentHV" label="高压电流（A）" width="140" />
                        <el-table-column prop="ResistanceHV" label="高压电阻（Ω）" width="140" />
                        <el-table-column prop="CurrentLV" label="低压电流（A）" width="140" v-if="!isSanRaoZu" />
                        <el-table-column prop="ResistanceLV" label="低压电阻（Ω）" width="140" v-if="!isSanRaoZu" />
                        <el-table-column prop="CurrentLV" label="低压1电流（A）" width="140" v-if="isSanRaoZu" />
                        <el-table-column prop="ResistanceLV" label="低压1电阻（Ω）" width="140" v-if="isSanRaoZu" />
                        <el-table-column prop="CurrentYV" label="低压2电流（A）" width="140" v-if="isSanRaoZu" />
                        <el-table-column prop="ResistanceYV" label="低压2电阻（Ω）" width="140" v-if="isSanRaoZu" />
                    </el-table-column>
                </el-table>
            </div>
        </el-tab-pane>
    </el-tabs>
    <el-dialog v-model="powerRecordRowDialogVisible" title="温升电流电压试验数据明细" width="1000px">
        <el-form label-position="right" label-width="120px" :model="selectedTempRisePowerRecord" class="m-font-default"
            size="default">
            <el-row :gutter="20">
                <el-col v-for="(field, index) in currentRecordFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
                    (recordType === 2 && field.hv_spc_desc !== 'none') ||
                    (recordType === 3 && field.dlv_desc !== 'none')
                    " :key="index" :span="12" :lg="8">
                    <el-form-item
                        :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                        :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                        style="margin-bottom: 14px">
                        <el-input v-model="selectedTempRisePowerRecord[field.name]"
                            :disabled="field.key || field.parent_key" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="powerRecordRowDialogVisible = false">退出</el-button>
                <el-button type="primary" @click="handleUpdateTempRiseRecord">提交修改</el-button>
            </span>
        </template>
    </el-dialog>

    <el-dialog v-model="resistanceRecordRowDialogVisible" title="温升电阻试验数据明细" width="1000px">
        <el-form label-position="right" label-width="120px" :model="selectedTempRiseResistanceRecord"
            class="m-font-default" size="default">
            <el-row :gutter="20">
                <el-col v-for="(field, index) in tempRiseTestResistanceFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
                    (recordType === 2 && field.hv_spc_desc !== 'none') ||
                    (recordType === 3 && field.dlv_desc !== 'none')
                    " :key="index" :span="12" :lg="8">
                    <el-form-item
                        :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                        :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                        style="margin-bottom: 14px">
                        <el-input v-model="selectedTempRiseResistanceRecord[field.name]"
                            :disabled="field.key || field.parent_key" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="resistanceRecordRowDialogVisible = false">退出</el-button>
                <el-button type="primary" @click="handleUpdateTempRiseResistance">提交修改</el-button>
            </span>
        </template>
    </el-dialog>

    <el-dialog v-model="exportRangeSelectDialogVisible" title="选择负载热电阻开始时间" width="30%">
        <strong>负载热电阻开始时间</strong>
        <el-select v-model="tempRiseResistanceStartTime">
            <el-option v-for="type in tempRiseResistanceTimeRanges" :key="type" :label="type" :value="type"></el-option>
        </el-select>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="exportRangeSelectDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleStartExport()">开始导出</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script lang="ts">
import { ExperimentDataFieldDef, WorkflowDef } from '@renderer/types';
import { computed, defineComponent, h, nextTick, onBeforeMount, onMounted, ref } from 'vue'
import { CommonTempRiseConfigFieldsDef, CommonTempRiseConfig, CommonTempRiseConfigDef, TempRiseTestingIndex } from '@renderer/utils/bean/common-temp-rise-config';
import { CommonTempRiseTestRecord, CommonTempRiseTestRecordDef, CommonTempRiseTestRecordFieldsDef } from '@renderer/utils/bean/common-temp-rise-record';
import { TempRiseTestRecord, TempRiseTestRecordDef } from '@renderer/utils/bean/temp-rise-test-record';
import { TempRiseChannelDefinition, ChannelDef } from '@renderer/utils/bean/temp-rise-channel-definition';
import { ElMessage, ElMessageBox, ElNotification, TableColumnCtx } from 'element-plus';
import { getLogger } from '@renderer/utils/logger';
import { useStore } from 'vuex';
import { TempRiseCoolResistance, TempRiseCoolResistanceDef, TempRiseCoolResistanceFieldsDef } from '@renderer/utils/bean/temp-rise-cool-resistance';
import { MysqlError, OkPacket } from 'mysql';
import { dateTimeFormat } from '@renderer/utils';
import { CommonTempRiseTestResistance, CommonTempRiseTestResistanceDef, CommonTempRiseTestResistanceFieldsDef } from '@renderer/utils/bean/common-temp-rise-resistance';
import { exportCommTempRise, exportCommTempRiseResisitance } from '@renderer/utils/printer';
import { CommTempRiseReport } from '../../types';
import { TempRiseCommonInfo, TempRiseCommonInfoDef } from '@renderer/utils/bean/temp-rise-common-info';

export default defineComponent({
    name: 'CommonTempRisePanel',
    props: {
        workflow_id: {
            type: String
        },
        testing_phase: {
            type: String
        },
        testing_status: {
            type: String
        },
        recordType: {
            type: Number,
            default: 1
        }
    },
    emits: ['onEditDone'],
    setup(props, ctx) {
        var logger = getLogger('common-temp-rise')
        const formBox = ref<HTMLDivElement>(null)

        const editable = ref(false)

        const title = ref('常规温升')
        const printing = ref(false)

        const powerRecordRowDialogVisible = ref(false)
        const resistanceRecordRowDialogVisible = ref(false)
        const exportRangeSelectDialogVisible = ref(false)

        const beanFieldDef = ref<ExperimentDataFieldDef[]>(CommonTempRiseConfigFieldsDef)
        const tempRiseTestRecordFieldDef = ref<ExperimentDataFieldDef[]>(CommonTempRiseTestRecordFieldsDef)
        const tempRiseTestResistanceFieldDef = ref<ExperimentDataFieldDef[]>(CommonTempRiseTestResistanceFieldsDef)
        const tempRiseCoolResistancebeanFieldDef = ref<ExperimentDataFieldDef[]>(TempRiseCoolResistanceFieldsDef)

        const workflow = ref<WorkflowDef>(null)

        const tempRiseCoolResistance = ref<TempRiseCoolResistanceDef>(new TempRiseCoolResistanceDef())

        const store = useStore()

        const submit = () => {
            if (isTempRiseCommonInfoFromDB) {
                TempRiseCommonInfo.updateDb(currentTempRiseCommonInfo.value, (err: MysqlError) => { if (err) { ElMessage.error('温升电压电流等数据更新失败！' + err) } })
            } else {
                TempRiseCommonInfo.insertDb(currentTempRiseCommonInfo.value, (err: MysqlError) => { if (err) { ElMessage.error('温升电压电流等数据更新失败！') } })
            }

            if (tempRiseCoolResistance.value.workflow_id != workflow.value.ID) {
                tempRiseCoolResistance.value.workflow_id = workflow.value.ID
                tempRiseCoolResistance.value.testing_index = testingIndexValue.value
                tempRiseCoolResistance.value.testing_status = testingStatusValue.value
                tempRiseCoolResistance.value.cooling_mode = coolingModeValue.value
                TempRiseCoolResistance.insertDb(tempRiseCoolResistance.value, (err: MysqlError | null, result?: OkPacket) => {
                    if (err) {
                        ElMessage.error('温升冷电阻数据插入失败！')
                    } else {
                        ElMessage.success('提交成功!')
                    }
                })
            } else {
                TempRiseCoolResistance.updateDb(tempRiseCoolResistance.value, (err: MysqlError | null, result?: OkPacket) => {
                    if (err) {
                        ElMessage.error('温升冷电阻数据更新失败！')
                    } else {
                        ElMessage.success('提交成功!')
                    }
                })
            }

            if (currentTempRisePowerConfig != null) {
                currentTempRisePowerConfig.remark = tempRisePowerConfigRemark.value
                CommonTempRiseConfig.updateDb(currentTempRisePowerConfig, (err) => { if (err) { logger.error(err) } })
            }
            if (currentTempRiseResistanceConfig != null && (currentTempRiseResistanceConfig.testing_user != tempRiseResistanceTester.value || currentTempRiseResistanceConfig.datetime != tempRiseResistanceTestDate.value)) {
                currentTempRiseResistanceConfig.testing_user = tempRiseResistanceTester.value
                currentTempRiseResistanceConfig.datetime = tempRiseResistanceTestDate.value
                CommonTempRiseConfig.updateDb(currentTempRiseResistanceConfig, (err: MysqlError | null) => {
                    if (err) { ElMessage.error('测试人员、测试时间更新失败！' + err) }
                })
            } else if (currentTempRiseResistanceConfig == null && (tempRiseResistanceTester.value != '' || tempRiseResistanceTestDate.value != '')) {
                ElNotification({
                    title: '告警',
                    message: '温升热电阻未测量，无法设置试验人员或者试验日期',
                    type: 'warning',
                    dangerouslyUseHTMLString: true,
                    position: 'bottom-right'
                })
            }

            ctx.emit('onEditDone', "")
            editable.value = false
        }

        const testingKeyChange = () => {
            console.log('selection key change')
            updateCoolResistanceInfo()
            updatePowerRecords()
            updateResistanceRecords()
            updateTempRiseCommonInfo()
        }

        const timestampformatter = (row: CommonTempRiseTestRecordDef, column: TableColumnCtx<CommonTempRiseTestRecordDef>) => {
            const time = row.Timestamp.split(' ')[1]
            if (time === '00:00:00' && row.Timestamp == recordData.value[0].Timestamp) {
                return '温度通道'
            }
            return time
        }

        const voltageTypeFormatter = (row: CommonTempRiseTestResistanceDef) => {
            if (row.VoltageType === 1) {
                return '高压'
            }
            if (row.VoltageType === 2) {
                return '低压1'
            }
            if (row.VoltageType === 3) {
                return '低压2'
            }
            return '常规'
        }

        const fieldWidth = computed(() => {
            return coolingModeValue.value === 'AFWF' ? 68 : 100
        })

        const recordData = ref<any[]>([])
       const resistanceData = ref<CommonTempRiseTestResistanceDef[]>([])
        const isNewDb = ref(false)
        const channelDefs = ref<ChannelDef[]>([])
        var resistanceDataSource = null as (CommonTempRiseTestResistanceDef[] | null)

        const testingPhaseValue = ref('空载')
        const testingPhaseOptions = ref([
            {
                value: '空载',
                label: '空载',
            },
            {
                value: '负载',
                label: '负载',
            },
        ])

        const testingStatusValue = ref('本体')
        const testingStatusOptions = ref([
            {
                value: '本体',
                label: '本体',
            },
            {
                value: '罩壳',
                label: '罩壳',
            },
        ])

        const coolingModeValue = ref('AN')
        const coolingModeOptions = ref([
            { value: 'AN' },
            { value: 'AF' },
            { value: 'AFWF' },
        ])

        const testingIndexValue = ref<number | null>(null)
        const testingIndexOptions = ref([
            { value: 1, label: 1 },
            { value: 2, label: 2 },
            { value: 3, label: 3 },
            { value: 4, label: 4 },
            { value: 5, label: 5 },
            { value: 6, label: 6 },
            { value: 7, label: 7 },
            { value: 8, label: 8 },
            { value: 9, label: 9 },
            { value: 10, label: 10 },
        ])

        const tempTestMode = computed(() => {
            if (coolingModeValue.value === 'AN' || (coolingModeValue.value === 'AF' && workflow.value.TempRiseRelativeTo != '进风口温度')) {
                return 'COMMON'
            }
            if (coolingModeValue.value === 'AF' && workflow.value.TempRiseRelativeTo == '进风口温度') {
                return 'AF_AIR'
            }
            if (coolingModeValue.value === 'AFWF') {
                return 'AFWF'
            }
            return 'COMMON'
        })

        const isSanRaoZu = computed(() => {
            return workflow.value.WorkflowType === '三绕组'
        })

        const resistanceTitle = computed(() => {
            return testingPhaseValue.value + '热电阻'
        })

        var isTempRiseCommonInfoFromDB = false
        var currentTempRiseCommonInfo = ref<TempRiseCommonInfoDef>(new TempRiseCommonInfoDef())
        var currentTempRisePowerConfig: CommonTempRiseConfigDef = null
        var currentTempRiseResistanceConfig: CommonTempRiseConfigDef = null
        var tempRisePowerConfigRemark = ref<string>('')
        var tempRiseResistanceTester = ref<string>('')
        var tempRiseResistanceTestDate = ref<string>('')

        const updateTestingIndexs = async () => {
            logger.info(`updateTestingIndexs`)
            testingIndexOptions.value = []
            let testing_indexs = await CommonTempRiseConfig.getTestingIndexsByWorkflowId(workflow.value.ID)
            if (testing_indexs == null) {
                testing_indexs = []
            }

            // 获取冷电阻的test_index
            let tempRiseCoolTestIndexs: TempRiseTestingIndex[] = []
            tempRiseCoolResistances.forEach(v => { tempRiseCoolTestIndexs.push({ testing_index: v.testing_index }) })

            // 合并数组
            const combined = [...testing_indexs, ...tempRiseCoolResistances];

            // 使用 Set 进行去重（保留先出现的元素）
            const seen = new Set<number>();
            const unique: TempRiseTestingIndex[] = [];
            for (const item of combined) {
                if (!seen.has(item.testing_index)) {
                    seen.add(item.testing_index);
                    unique.push(item);
                }
            }

            // 按 testing_index 升序排序
            unique.sort((a, b) => a.testing_index - b.testing_index);

            testing_indexs = unique;

            if (testing_indexs.length === 0) {
                testingIndexValue.value = null
                logger.info(`testing_index count = 0, no data`)
                return
            }

            testing_indexs.forEach((v: TempRiseTestingIndex) => {
                testingIndexOptions.value.push({ value: v.testing_index, label: v.testing_index })
            })
            testingIndexValue.value = testing_indexs[0].testing_index
            logger.info(`testing_index count = ${testing_indexs.length}, selected testing_index = ${testingIndexValue.value}`)
        }

       const updatePowerRecords = async () => {
           var _vs = await CommonTempRiseConfig.getByKey(workflow.value.ID, testingPhaseValue.value, testingStatusValue.value, testingIndexValue.value, coolingModeValue.value, 1)
            if (_vs == null || _vs.length == 0) {
                recordData.value = null
                currentTempRisePowerConfig = null
                tempRisePowerConfigRemark.value = ''
                isNewDb.value = false
                channelDefs.value = []
            } else {
                currentTempRisePowerConfig = _vs[0]
                tempRisePowerConfigRemark.value = currentTempRisePowerConfig.remark
                await updatePowerRecordsNew(_vs[0].ID)
            }
        }
        // 将新表记录归一化为表格可显示的行：固定列映射到老模板使用的 prop 名，动态温度通道从 temperatures JSON 展开
        const normalizeNewRecord = (raw: TempRiseTestRecordDef): any => {
            let temps: Record<string, number> = {}
            try {
                const parsed = JSON.parse(raw.temperatures)
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    temps = parsed
                }
            } catch (e) {
                // temperatures 解析失败按空通道处理
            }
            const row: any = {
                ID: String(raw.id),
                Timestamp: raw.timestamp,
                ua: raw.ua,
                ub: raw.ub,
                uc: raw.uc,
                u3: raw.u3,
                ia: raw.ia,
                ib: raw.ib,
                ic: raw.ic,
                i3: raw.i3,
                p3: raw.p3,
                fu: raw.fu,
                OutletWaterTemperature: raw.outlet_water_temp,
                InletWaterTemperature: raw.inlet_water_temp,
                AmbientTemperature1: raw.ambient_temp_1,
                AmbientTemperature2: raw.ambient_temp_2,
                OutletAirTemperature1: raw.outlet_air_temp_1,
                OutletAirTemperature2: raw.outlet_air_temp_2,
                OutletAirTemperature3: raw.outlet_air_temp_3,
                OutletAirTemperature4: raw.outlet_air_temp_4,
                OutletAirTemperature5: raw.outlet_air_temp_5,
                OutletAirTemperature6: raw.outlet_air_temp_6,
                OutletAirTemperature7: raw.outlet_air_temp_7,
                OutletAirTemperature8: raw.outlet_air_temp_8,
                WaterFlowRate: raw.water_flow_rate,
                _raw: raw,
                _isNewDb: true,
            }
            Object.assign(row, temps)
            return row
        }

        // 新库通道名称 → 老表固定列的映射别名（小写归一化匹配，匹配 title/roleName/roleKey 任一）
        const legacyTempFieldAliases: { field: keyof CommonTempRiseTestRecordDef; aliases: string[] }[] = [
            { field: 'WindingATemperature', aliases: ['线圈A', '绕组A', 'windinga', '线圈a', '绕组a'] },
            { field: 'WindingBTemperature', aliases: ['线圈B', '绕组B', 'windingb', '线圈b', '绕组b'] },
            { field: 'WindingCTemperature', aliases: ['线圈C', '绕组C', 'windingc', '线圈c', '绕组c'] },
            { field: 'CoreTemperature', aliases: ['铁心', '铁芯', 'core'] },
            { field: 'AmbientATemperature', aliases: ['环境温度1', '环境A', 'enva', '环境1', '环境a'] },
            { field: 'AmbientBTemperature', aliases: ['环境温度2', '环境B', 'envb', '环境2', '环境b'] },
            { field: 'AmbientCTemperature', aliases: ['环境温度3', '环境C', 'envc', '环境3', '环境c'] },
            { field: 'AmbientDTemperature', aliases: ['环境温度4', '环境D', 'envd', '环境4', '环境d'] },
            { field: 'Outlet1', aliases: ['出风口温度1', 'outlet1', '出风1', '罩壳出风口温度1'] },
            { field: 'Outlet2', aliases: ['出风口温度2', 'outlet2', '出风2', '罩壳出风口温度2'] },
            { field: 'Outlet3', aliases: ['出风口温度3', 'outlet3', '出风3', '罩壳出风口温度3'] },
            { field: 'Outlet4', aliases: ['出风口温度4', 'outlet4', '出风4', '罩壳出风口温度4'] },
            { field: 'Outlet5', aliases: ['出风口温度5', 'outlet5', '出风5', '罩壳出风口温度5'] },
            { field: 'Outlet6', aliases: ['出风口温度6', 'outlet6', '出风6', '罩壳出风口温度6'] },
            { field: 'Inlet1', aliases: ['进风口温度1', 'inlet1', '进风1', '罩壳进风口温度1'] },
            { field: 'Inlet2', aliases: ['进风口温度2', 'inlet2', '进风2', '罩壳进风口温度2'] },
            { field: 'Inlet3', aliases: ['进风口温度3', 'inlet3', '进风3', '罩壳进风口温度3'] },
            { field: 'TopTemperature', aliases: ['壳内顶部温度', '顶部温度', 'toptemperature', 'top', '壳顶温度'] },
        ]

        // 将新库记录按通道名称映射为老表 CommonTempRiseTestRecordDef，供当前只支持老结构的打印端消费。
        // 用户约定 线圈A/B/C、铁心、环境温度1..4 这 8 个通道一定存在；罩壳出/进风口、顶部若存在也一并映射。
        const convertNewToLegacy = (raw: TempRiseTestRecordDef, defs: ChannelDef[]): CommonTempRiseTestRecordDef => {
            let temps: Record<string, number> = {}
            try {
                const parsed = JSON.parse(raw.temperatures)
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    temps = parsed
                }
            } catch (e) {
                // temperatures 解析失败按空通道处理
            }
            const norm = (s: any) => String(s ?? '').trim().toLowerCase()
            // 名称(归一化) -> roleKey 索引
            const nameToKey = new Map<string, string>()
            for (const d of defs) {
                if (!d.roleKey) {
                    continue
                }
                for (const name of [d.title, d.roleName, d.roleKey]) {
                    const n = norm(name)
                    if (n && !nameToKey.has(n)) {
                        nameToKey.set(n, d.roleKey)
                    }
                }
            }
            const legacy = new CommonTempRiseTestRecordDef()
            legacy.ID = String(raw.test_info_id ?? raw.id)
            legacy.Timestamp = raw.timestamp
            legacy.workflow_id = raw.workflow_id
            // 电气固定列新老列名一致
            legacy.ua = raw.ua
            legacy.ub = raw.ub
            legacy.uc = raw.uc
            legacy.u3 = raw.u3
            legacy.ia = raw.ia
            legacy.ib = raw.ib
            legacy.ic = raw.ic
            legacy.i3 = raw.i3
            legacy.p3 = raw.p3
            legacy.fu = raw.fu
            // 水冷固定列 snake_case -> PascalCase
            legacy.OutletWaterTemperature = raw.outlet_water_temp
            legacy.InletWaterTemperature = raw.inlet_water_temp
            legacy.AmbientTemperature1 = raw.ambient_temp_1
            legacy.AmbientTemperature2 = raw.ambient_temp_2
            legacy.OutletAirTemperature1 = raw.outlet_air_temp_1
            legacy.OutletAirTemperature2 = raw.outlet_air_temp_2
            legacy.OutletAirTemperature3 = raw.outlet_air_temp_3
            legacy.OutletAirTemperature4 = raw.outlet_air_temp_4
            legacy.OutletAirTemperature5 = raw.outlet_air_temp_5
            legacy.OutletAirTemperature6 = raw.outlet_air_temp_6
            legacy.OutletAirTemperature7 = raw.outlet_air_temp_7
            legacy.OutletAirTemperature8 = raw.outlet_air_temp_8
            legacy.WaterFlowRate = raw.water_flow_rate
            // 动态温度通道按名称匹配映射到老表固定列
            const legacyAny: any = legacy
            for (const target of legacyTempFieldAliases) {
                let value: number = null
                for (const alias of target.aliases) {
                    const key = nameToKey.get(norm(alias))
                    if (key != null && temps[key] != null) {
                        value = temps[key]
                        break
                    }
                }
                legacyAny[target.field] = value
            }
            return legacy
        }

        const updatePowerRecordsNew = async (configId: string) => {
            // 检测该批次温升过程数据在新表(tempRiseTestRecord)还是老表(commonTempRiseTestRecord)
            const hasNew = await TempRiseTestRecord.hasDataForTestInfoId(configId)
            isNewDb.value = hasNew
            logger.info(`[display] configId=${configId} cooling_mode=${coolingModeValue.value} phase=${testingPhaseValue.value} status=${testingStatusValue.value} index=${testingIndexValue.value} isNewDb=${hasNew}`)
            if (!hasNew) {
                channelDefs.value = []
                CommonTempRiseTestRecord.getById(configId).then((v) => {
                    logger.info(`[display] 走老库 commonTempRiseTestRecord, 记录数=${v != null ? v.length : 0}`)
                    recordData.value = v
                    for (var item of recordData.value) {
                        if (item == null) {
                            continue
                        }
                        item.Timestamp = dateTimeFormat(item.Timestamp)
                    }
                })
                return
            }
            channelDefs.value = await TempRiseChannelDefinition.getChannelDefs(workflow.value.ID, coolingModeValue.value)
            logger.info(`[display] 走新库 tempRiseTestRecord, 通道数=${channelDefs.value.length} 标题=${channelDefs.value.map((c) => c.title || c.roleKey).join('/')}`)
            const rawRecords = await TempRiseTestRecord.getByTestInfoId(configId)
            logger.info(`[display] 新库记录数=${rawRecords != null ? rawRecords.length : 0}`)
            const rows = (rawRecords ?? []).slice()
            rows.sort((a, b) => {
                const ta = new Date(a.timestamp).getTime()
                const tb = new Date(b.timestamp).getTime()
                return ta - tb
            })
            recordData.value = rows.map((raw) => normalizeNewRecord(raw))
            for (var item of recordData.value) {
                if (item == null) {
                    continue
                }
                item.Timestamp = dateTimeFormat(item.Timestamp)
            }
        }

        const updateResistanceRecords = async () => {
            var _vs = await CommonTempRiseConfig.getByKey(workflow.value.ID, testingPhaseValue.value, testingStatusValue.value, testingIndexValue.value, coolingModeValue.value, 2)
            if (_vs == null || _vs.length == 0) {
                resistanceDataSource = null
                resistanceData.value = null
                currentTempRiseResistanceConfig = null
                tempRiseResistanceTester.value = ''
                tempRiseResistanceTestDate.value = ''
            } else {
                currentTempRiseResistanceConfig = _vs[0]
                currentTempRiseResistanceConfig.datetime = dateTimeFormat(currentTempRiseResistanceConfig.datetime).split(' ')[0]
                tempRiseResistanceTester.value = currentTempRiseResistanceConfig.testing_user
                tempRiseResistanceTestDate.value = currentTempRiseResistanceConfig.datetime
                CommonTempRiseTestResistance.getById(_vs[0].ID).then((v) => {
                    resistanceDataSource = v
                    // if (v.filter((item: CommonTempRiseTestResistanceDef) => { return item.VoltageType != 0 }).length > 0) {
                    // }
                    if (isSanRaoZu.value) {
                        resistanceData.value = []
                        var hv = v.filter((item: CommonTempRiseTestResistanceDef) => { return item.VoltageType == 1 }).sort((a, b) => a.SortIndex - b.SortIndex)
                        var lv1 = v.filter((item: CommonTempRiseTestResistanceDef) => { return item.VoltageType == 2 }).sort((a, b) => a.SortIndex - b.SortIndex)
                        var lv2 = v.filter((item: CommonTempRiseTestResistanceDef) => { return item.VoltageType == 3 }).sort((a, b) => a.SortIndex - b.SortIndex)

                        for (var i = 0; i < hv.length; i++) {
                            var resistance = {
                                ID: hv[i].ID,
                                SortIndex: hv[i].SortIndex,
                                CurrentTime: hv[i].CurrentTime,
                                CurrentHV: hv[i].CurrentHV,
                                ResistanceHV: hv[i].ResistanceHV,
                                CurrentLV: (i < lv1.length ? lv1[i].CurrentHV : null),
                                ResistanceLV: (i < lv1.length ? lv1[i].ResistanceHV : null),
                                CurrentYV: (i < lv2.length ? lv2[i].CurrentHV : null),
                                ResistanceYV: (i < lv2.length ? lv2[i].ResistanceHV : null),
                                hvFromDB: true,
                                lv1FromDB: (i < lv1.length),
                                lv2FromDB: (i < lv2.length),
                            } as CommonTempRiseTestResistanceDef
                            resistanceData.value.push(resistance)
                        }
                    } else {
                        resistanceData.value = v
                    }
                })
            }
        }

        const updateCoolResistanceInfo = async () => {
            var _ts = await TempRiseCoolResistance.getByKey(workflow.value.ID, testingIndexValue.value, testingStatusValue.value, coolingModeValue.value)
            if (_ts != null && _ts.length != 0) {
                tempRiseCoolResistance.value = _ts[0]
            } else {
                tempRiseCoolResistance.value = new TempRiseCoolResistanceDef()
            }
        }

        const updateTempRiseCommonInfo = async () => {
            var _ts = await TempRiseCommonInfo.getByKey(workflow.value.ID, testingPhaseValue.value, testingIndexValue.value, coolingModeValue.value)
            if (_ts != null && _ts.length != 0) {
                currentTempRiseCommonInfo.value = _ts[0]
                isTempRiseCommonInfoFromDB = true
            } else {
                currentTempRiseCommonInfo.value = new TempRiseCommonInfoDef()
                currentTempRiseCommonInfo.value.workflow_id = workflow.value.ID
                currentTempRiseCommonInfo.value.TestingPhase = testingPhaseValue.value
                currentTempRiseCommonInfo.value.TestIndex = testingIndexValue.value
                currentTempRiseCommonInfo.value.CoolingMode = coolingModeValue.value
                currentTempRiseCommonInfo.value.CoolingEquipment = 0
                isTempRiseCommonInfoFromDB = false
            }
        }

        let tempRiseCoolResistances: TempRiseCoolResistanceDef[] = [] //该workflow的所有冷电阻数据

        // 获取全量的冷电阻数据
        const getCoolResistanceInfoByWorkflow = async () => {
            var _ts = await TempRiseCoolResistance.getByWorkflowId(workflow.value.ID)
            if (_ts != null && _ts.length != 0) {
                tempRiseCoolResistances = _ts
            } else {
                tempRiseCoolResistances = []
            }
        }

        onBeforeMount(async () => {
            workflow.value = store.getters.workflowForRecords as WorkflowDef
            console.log('CommonTempRisePanel workflow_id = ' + workflow.value.ID)
            if (workflow.value != null) {
                if (workflow.value.WorkflowType === '三绕组' && workflow.value.RatedPower1 != workflow.value.RatedPower2) {
                    testingPhaseOptions.value = [{
                        value: '空载',
                        label: '空载',
                    },
                    {
                        value: '负载（大容量）',
                        label: '负载（大容量）',
                    },
                    {
                        value: '负载（小容量）',
                        label: '负载（小容量）',
                    },]
                }
            }
            await getCoolResistanceInfoByWorkflow()
            await updateTestingIndexs()
            await updateCoolResistanceInfo()
            await updatePowerRecords()
            await updateResistanceRecords()
            await updateTempRiseCommonInfo()
        })

        onMounted(() => {
            nextTick(() => {
                if (formBox.value != null) {
                    // console.log(formBox.value)
                    const labelDoms = formBox.value.querySelectorAll('label.el-form-item__label')
                    console.log(`label count ${labelDoms.length}`)
                    labelDoms.forEach((l) => {
                        l.classList.add('form-item-font')
                    })
                }
            })
        })

        const selectedTempRisePowerRecord = ref<any>(new CommonTempRiseTestRecordDef())
       const selectedTempRiseResistanceRecord = ref<CommonTempRiseTestResistanceDef>(new CommonTempRiseTestResistanceDef())
        // 新表记录编辑弹窗使用的字段定义：固定列 + 动态温度通道
        const newDbRecordFieldDefs = computed<ExperimentDataFieldDef[]>(() => {
            const fixed: ExperimentDataFieldDef[] = [
                { name: 'Timestamp', routine_desc: '时间戳', hv_spc_desc: '时间戳', dlv_desc: '时间戳', key: true },
                { name: 'ua', routine_desc: '电压A', hv_spc_desc: '电压A', dlv_desc: '电压A', key: false },
                { name: 'ub', routine_desc: '电压B', hv_spc_desc: '电压B', dlv_desc: '电压B', key: false },
                { name: 'uc', routine_desc: '电压C', hv_spc_desc: '电压C', dlv_desc: '电压C', key: false },
                { name: 'u3', routine_desc: '电压平均', hv_spc_desc: '电压平均', dlv_desc: '电压平均', key: false },
                { name: 'ia', routine_desc: '电流A', hv_spc_desc: '电流A', dlv_desc: '电流A', key: false },
                { name: 'ib', routine_desc: '电流B', hv_spc_desc: '电流B', dlv_desc: '电流B', key: false },
                { name: 'ic', routine_desc: '电流C', hv_spc_desc: '电流C', dlv_desc: '电流C', key: false },
                { name: 'i3', routine_desc: '电流平均', hv_spc_desc: '电流平均', dlv_desc: '电流平均', key: false },
                { name: 'p3', routine_desc: '总损耗', hv_spc_desc: '总损耗', dlv_desc: '总损耗', key: false },
                { name: 'fu', routine_desc: '频率', hv_spc_desc: '频率', dlv_desc: '频率', key: false },
                { name: 'OutletWaterTemperature', routine_desc: '出水口温度', hv_spc_desc: '出水口温度', dlv_desc: '出水口温度', key: false },
                { name: 'InletWaterTemperature', routine_desc: '进水口温度', hv_spc_desc: '进水口温度', dlv_desc: '进水口温度', key: false },
                { name: 'AmbientTemperature1', routine_desc: '外循环环境温度1', hv_spc_desc: '外循环环境温度1', dlv_desc: '外循环环境温度1', key: false },
                { name: 'AmbientTemperature2', routine_desc: '外循环环境温度2', hv_spc_desc: '外循环环境温度2', dlv_desc: '外循环环境温度2', key: false },
                { name: 'OutletAirTemperature1', routine_desc: '外循环出风口温度1', hv_spc_desc: '外循环出风口温度1', dlv_desc: '外循环出风口温度1', key: false },
                { name: 'OutletAirTemperature2', routine_desc: '外循环出风口温度2', hv_spc_desc: '外循环出风口温度2', dlv_desc: '外循环出风口温度2', key: false },
                { name: 'OutletAirTemperature3', routine_desc: '外循环出风口温度3', hv_spc_desc: '外循环出风口温度3', dlv_desc: '外循环出风口温度3', key: false },
                { name: 'OutletAirTemperature4', routine_desc: '外循环出风口温度4', hv_spc_desc: '外循环出风口温度4', dlv_desc: '外循环出风口温度4', key: false },
                { name: 'OutletAirTemperature5', routine_desc: '外循环出风口温度5', hv_spc_desc: '外循环出风口温度5', dlv_desc: '外循环出风口温度5', key: false },
                { name: 'OutletAirTemperature6', routine_desc: '外循环出风口温度6', hv_spc_desc: '外循环出风口温度6', dlv_desc: '外循环出风口温度6', key: false },
                { name: 'OutletAirTemperature7', routine_desc: '外循环出风口温度7', hv_spc_desc: '外循环出风口温度7', dlv_desc: '外循环出风口温度7', key: false },
                { name: 'OutletAirTemperature8', routine_desc: '外循环出风口温度8', hv_spc_desc: '外循环出风口温度8', dlv_desc: '外循环出风口温度8', key: false },
                { name: 'WaterFlowRate', routine_desc: '冷却液流量', hv_spc_desc: '冷却液流量', dlv_desc: '冷却液流量', key: false },
            ]
            const dynamic: ExperimentDataFieldDef[] = channelDefs.value.map((c) => ({
                name: c.roleKey,
                routine_desc: c.title || c.roleName || c.roleKey,
                hv_spc_desc: c.title || c.roleName || c.roleKey,
                dlv_desc: c.title || c.roleName || c.roleKey,
                key: false,
            }))
            return [...fixed, ...dynamic]
        })

        const currentRecordFieldDef = computed<ExperimentDataFieldDef[]>(() => {
            const sel = selectedTempRisePowerRecord.value as any
            if (sel && sel._isNewDb) {
                return newDbRecordFieldDefs.value
            }
            return tempRiseTestRecordFieldDef.value
        })

        const tempRiseRecordRowDClock = (row: any) => {
            logger.info(row)
            selectedTempRisePowerRecord.value = row
            powerRecordRowDialogVisible.value = true
        }

        const tempRiseResistanceRowDClock = (row: CommonTempRiseTestResistanceDef) => {
            logger.info(row)
            selectedTempRiseResistanceRecord.value = row
            resistanceRecordRowDialogVisible.value = true
        }

        const handleUpdateTempRiseRecord = () => {
            const row = selectedTempRisePowerRecord.value as any
            if (row == null) {
                return
            }
            if (row._isNewDb) {
                // 新表：回写固定列并重新序列化 temperatures JSON
                const raw = { ...row._raw } as TempRiseTestRecordDef
                raw.ua = row.ua
                raw.ub = row.ub
                raw.uc = row.uc
                raw.u3 = row.u3
                raw.ia = row.ia
                raw.ib = row.ib
                raw.ic = row.ic
                raw.i3 = row.i3
                raw.p3 = row.p3
                raw.fu = row.fu
                raw.outlet_water_temp = row.OutletWaterTemperature
                raw.inlet_water_temp = row.InletWaterTemperature
                raw.ambient_temp_1 = row.AmbientTemperature1
                raw.ambient_temp_2 = row.AmbientTemperature2
                raw.outlet_air_temp_1 = row.OutletAirTemperature1
                raw.outlet_air_temp_2 = row.OutletAirTemperature2
                raw.outlet_air_temp_3 = row.OutletAirTemperature3
                raw.outlet_air_temp_4 = row.OutletAirTemperature4
                raw.outlet_air_temp_5 = row.OutletAirTemperature5
                raw.outlet_air_temp_6 = row.OutletAirTemperature6
                raw.outlet_air_temp_7 = row.OutletAirTemperature7
                raw.outlet_air_temp_8 = row.OutletAirTemperature8
                raw.water_flow_rate = row.WaterFlowRate
                const temps: Record<string, number> = {}
                channelDefs.value.forEach((c) => { temps[c.roleKey] = row[c.roleKey] })
                raw.temperatures = JSON.stringify(temps)
                TempRiseTestRecord.updateDb(raw, (err: MysqlError | null, result?: OkPacket) => {
                    if (err) {
                        ElMessageBox.alert("数据刷新失败，请检查后重试" + err)
                    } else {
                        ElMessage.success({ message: '数据刷新成功' })
                        powerRecordRowDialogVisible.value = false
                        updatePowerRecords()
                    }
                })
                return
            }
            CommonTempRiseTestRecord.updateDb(row, (err: MysqlError | null, result?: OkPacket) => {
                if (err) {
                    ElMessageBox.alert("数据刷新失败，请检查后重试");
                } else {
                    ElMessage.success({
                        message: '数据刷新成功',
                    })
                    powerRecordRowDialogVisible.value = false
                    updatePowerRecords()
                }
            })
        }

        const handleUpdateTempRiseResistance = () => {
            if (selectedTempRiseResistanceRecord.value == null) {
                return
            }
            if (isSanRaoZu.value) {
                var hv = {
                    ID: selectedTempRiseResistanceRecord.value.ID,
                    SortIndex: selectedTempRiseResistanceRecord.value.SortIndex,
                    CurrentTime: selectedTempRiseResistanceRecord.value.CurrentTime,
                    CurrentHV: selectedTempRiseResistanceRecord.value.CurrentHV,
                    ResistanceHV: selectedTempRiseResistanceRecord.value.ResistanceHV,
                    VoltageType: 1
                } as CommonTempRiseTestResistanceDef
                var lv1 = {
                    ID: selectedTempRiseResistanceRecord.value.ID,
                    SortIndex: selectedTempRiseResistanceRecord.value.SortIndex,
                    CurrentTime: selectedTempRiseResistanceRecord.value.CurrentTime,
                    CurrentHV: selectedTempRiseResistanceRecord.value.CurrentLV,
                    ResistanceHV: selectedTempRiseResistanceRecord.value.ResistanceLV,
                    VoltageType: 2
                } as CommonTempRiseTestResistanceDef
                var lv2 = {
                    ID: selectedTempRiseResistanceRecord.value.ID,
                    SortIndex: selectedTempRiseResistanceRecord.value.SortIndex,
                    CurrentTime: selectedTempRiseResistanceRecord.value.CurrentTime,
                    CurrentHV: selectedTempRiseResistanceRecord.value.CurrentYV,
                    ResistanceHV: selectedTempRiseResistanceRecord.value.ResistanceYV,
                    VoltageType: 3
                } as CommonTempRiseTestResistanceDef

                CommonTempRiseTestResistance.updateDb(hv, (err: MysqlError | null) => { if (err) { ElMessageBox.alert("数据刷新失败，请检查后重试"); } })

                if (selectedTempRiseResistanceRecord.value.lv1FromDB) {
                    CommonTempRiseTestResistance.updateDb(lv1, (err: MysqlError | null) => { if (err) { ElMessageBox.alert("数据刷新失败，请检查后重试"); } })
                } else if (lv1.CurrentHV != null || lv1.ResistanceHV != null) {
                    CommonTempRiseTestResistance.insertDb(lv1, (err: MysqlError | null) => { if (err) { ElMessageBox.alert("数据刷新失败，请检查后重试"); } else { selectedTempRiseResistanceRecord.value.lv1FromDB = true } })
                }

                if (selectedTempRiseResistanceRecord.value.lv2FromDB) {
                    CommonTempRiseTestResistance.updateDb(lv2, (err: MysqlError | null) => { if (err) { ElMessageBox.alert("数据刷新失败，请检查后重试"); } })
                } else if (lv2.CurrentHV != null || lv2.ResistanceHV != null) {
                    CommonTempRiseTestResistance.insertDb(lv2, (err: MysqlError | null) => { if (err) { ElMessageBox.alert("数据刷新失败，请检查后重试"); } else { selectedTempRiseResistanceRecord.value.lv2FromDB = true } })
                }
                resistanceRecordRowDialogVisible.value = false
                return
            }
            CommonTempRiseTestResistance.updateDb(selectedTempRiseResistanceRecord.value, (err: MysqlError | null, result?: OkPacket) => {
                if (err) {
                    ElMessageBox.alert("数据刷新失败，请检查后重试");
                } else {
                    ElMessage.success({
                        message: '数据刷新成功',
                    })
                    resistanceRecordRowDialogVisible.value = false
                    updateResistanceRecords()
                }
            })
        }

        const handleExportData = async () => {
            logger.info('handleExportData')

            var tempRiseTestResistances: CommonTempRiseTestResistanceDef[] = null
            var _vs = await CommonTempRiseConfig.getByKey(workflow.value.ID, '负载', testingStatusValue.value, testingIndexValue.value, coolingModeValue.value, 2)
            if (_vs != null && _vs.length > 0) {
                tempRiseTestResistances = await CommonTempRiseTestResistance.getById(_vs[0].ID)
            }
            tempRiseResistanceTimeRanges.value = []
            if (tempRiseTestResistances != null && tempRiseTestResistances.length > 0) {
                if (workflow.value.WorkflowType === '三绕组') {
                    tempRiseTestResistances.forEach((v) => { if (v.VoltageType === 1) { tempRiseResistanceTimeRanges.value.push(v.CurrentTime) } })
                } else {
                    tempRiseTestResistances.forEach((v) => tempRiseResistanceTimeRanges.value.push(v.CurrentTime))
                }
                exportRangeSelectDialogVisible.value = true
            } else {
                handleStartExport()
            }
            tempRiseResistanceStartTime.value = tempRiseResistanceTimeRanges.value.length > 0 ? tempRiseResistanceTimeRanges.value[0] : null
        }

        const tempRiseResistanceStartTime = ref<string>(null)
        const tempRiseResistanceTimeRanges = ref<string[]>([])

        const handleStartExport = async () => {
            printing.value = true
            var configs = await CommonTempRiseConfig.getByWorkflowId(workflow.value.ID)
            var testValues = await CommonTempRiseTestRecord.getByWorkflowId(workflow.value.ID)
            if (testValues != null) {
                testValues.forEach(v => v.Timestamp = dateTimeFormat(v.Timestamp))
            }
            // 新库批次过程数据：新老共存时各自独立读取，打印端按 test_info_id/cooling_mode 自行解析。
            // 打印端暂未支持新结构，新库工作令导出过程数据为空属预期，待打印程序升级后再消费。
            var testValuesNew: TempRiseTestRecordDef[] = []
            try {
                const _newRows = await TempRiseTestRecord.getByWorkflowId(workflow.value.ID)
                if (_newRows != null) {
                    testValuesNew = _newRows.map((r) => ({ ...r, timestamp: dateTimeFormat(r.timestamp) }))
                }
            } catch (e) {
                logger.error('load tempRiseTestRecord for export failed', e)
            }
            // 通道定义按冷却方式去重加载，供打印端解析新库 temperatures JSON 的 key
            var channelDefsByMode: { cooling_mode: string; defs: ChannelDef[] }[] = []
            if (testValuesNew.length > 0 && configs != null) {
                const seen = new Set<string>()
                for (const cfg of configs) {
                    const mode = cfg.cooling_mode
                    if (!mode || seen.has(mode)) {
                        continue
                    }
                    seen.add(mode)
                    const defs = await TempRiseChannelDefinition.getChannelDefs(workflow.value.ID, mode)
                    if (defs.length > 0) {
                        channelDefsByMode.push({ cooling_mode: mode, defs })
                    }
                }
            }
            var tempRiseTestResistances = await CommonTempRiseTestResistance.getByWorkflowId(workflow.value.ID)
            var powerConfig = currentTempRisePowerConfig
            if (powerConfig == null) {
                powerConfig = new CommonTempRiseConfigDef()
                powerConfig.cooling_mode = coolingModeValue.value
                powerConfig.testing_phase = testingPhaseValue.value
                powerConfig.testing_status = testingStatusValue.value
                powerConfig.testing_index = testingIndexValue.value
            }
            if (powerConfig != null && powerConfig.datetime != null) {
                powerConfig.datetime = dateTimeFormat(powerConfig.datetime)
            }
            var sanraozuNoEqualLowPowerCommonInfo: TempRiseCommonInfo = null
            if (workflow.value.WorkflowType === '三绕组' && workflow.value.RatedPower1 != workflow.value.RatedPower2) {
                var vs = await TempRiseCommonInfo.getByKey(workflow.value.ID, '负载（小容量）', testingIndexValue.value, coolingModeValue.value)
                if (vs != null && vs.length > 0) {
                    sanraozuNoEqualLowPowerCommonInfo = vs[0]
                }
            }

            // 导出数据来源判定日志：老库 commonTempRiseTestRecord vs 新库 tempRiseTestRecord
            const _oldCount = testValues != null ? testValues.length : 0
            logger.info(`[export] workflow=${workflow.value.ID} cooling_mode=${coolingModeValue.value} phase=${testingPhaseValue.value} status=${testingStatusValue.value} index=${testingIndexValue.value}`)
            logger.info(`[export] 老库记录(commonTempRiseTestRecord) count=${_oldCount}`)
            logger.info(`[export] 新库记录(tempRiseTestRecord) count=${testValuesNew.length}`)
            if (testValuesNew.length > 0) {
                logger.info(`[export] 新库通道定义: ${channelDefsByMode.map((m) => `${m.cooling_mode}(${m.defs.length}ch)`).join(', ')}`)
                const _firstNew = testValuesNew[0]
                logger.info(`[export] 新库首条 test_info_id=${_firstNew.test_info_id} timestamp=${_firstNew.timestamp} temperatures=${_firstNew.temperatures}`)
            }
            const _exportSource = testValuesNew.length > 0 ? (_oldCount > 0 ? 'NEW+OLD混合' : 'NEW新库') : (_oldCount > 0 ? 'OLD老库' : '空')
            logger.info(`[export] 导出数据来源判定 => ${_exportSource}`)

            // 新库记录按通道名称映射为老结构，并入老库记录，供当前只支持老结构的打印端消费。
            // 用户约定 线圈A/B/C、铁心、环境温度1..4 这 8 个通道一定存在；罩壳出/进风口、顶部若存在也一并映射。
            var legacyFromNew: CommonTempRiseTestRecordDef[] = []
            if (testValuesNew.length > 0) {
                const configById = new Map((configs ?? []).map((c) => [c.ID, c]))
                const defsByMode = new Map(channelDefsByMode.map((m) => [m.cooling_mode, m.defs]))
                for (const rec of testValuesNew) {
                    const cfg = configById.get(rec.test_info_id)
                    const mode = cfg != null ? cfg.cooling_mode : null
                    const defs = mode != null ? (defsByMode.get(mode) ?? []) : []
                    legacyFromNew.push(convertNewToLegacy(rec, defs))
                }
                logger.info(`[export] 新库->老结构转换记录 count=${legacyFromNew.length}`)
            }
            const legacyRecords = [...(testValues ?? []), ...legacyFromNew]

            const data = {
                workflow: workflow.value,
                currentTempRiseResistanceConfig: currentTempRiseResistanceConfig,
                currentTempRisePowerConfig: powerConfig,
                currentTempRiseCommonInfo: currentTempRiseCommonInfo.value,
                sanraozuNoEqualLowPowerCommonInfo: sanraozuNoEqualLowPowerCommonInfo,
                tempRiseResistanceTestConfigs: configs,
                tempRiseResistanceTestRecords: legacyRecords,
                coolResistance: tempRiseCoolResistance.value,
                tempRiseTestResistances: tempRiseTestResistances,
                resistanceStartTime: tempRiseResistanceStartTime.value,
                tempRiseTestRecordsNew: testValuesNew,
                tempRiseChannelDefs: channelDefsByMode,
            } as CommTempRiseReport
            exportCommTempRise(data, () => { printing.value = false })
        }

        const handleExportResistanceData = () => {
            if (resistanceDataSource == null || resistanceDataSource.length == 0) {
                ElMessage({
                    message: "热电阻数据为空，无法导出！"
                })
                return
            }
            printing.value = true
            const data = {
                workflow: workflow.value,
                resistances: resistanceDataSource,
                testing_phase: testingPhaseValue.value,
                testing_index: testingIndexValue.value,
                testing_status: testingStatusValue.value,
                cooling_mode: coolingModeValue.value
            }
            exportCommTempRiseResisitance(data, () => { printing.value = false })
        }

        var selectItems = [] as any[]

        const handleDeleteSelectionVolvateCurrentInfo = () => {
            ElMessageBox({
                title: '提示',
                message: h(
                    'span',
                    { class: 'm-font-default' },
                    `此操作将永久删除已选的${selectItems.length}条记录, 是否继续?`
                ),
                confirmButtonText: '确认',
                cancelButtonText: '取消',
                dangerouslyUseHTMLString: true,
                type: 'warning'
            })
                .then(() => {
                    let promises = []
                   selectItems.forEach((item: any) => {
                       let p
                       if (item._isNewDb) {
                           p = TempRiseTestRecord.removeById(item._raw.id)
                       } else {
                           p = CommonTempRiseTestRecord.dbOp.remove(`id = "${item.ID}" AND timestamp = "${item.Timestamp}"`)
                       }
                       promises.push(p)
                  })

                    Promise.all(promises).then(() => {
                        ElMessage.success('删除成功！')
                        updatePowerRecords()
                    })
                })
                .catch(() => {
                    ElMessage.info('已取消删除')
                })
        }

        const handleVolvateCurrentInfoSelectionChange = (val: any[]) => {
            selectItems = val
        }

        const refresh = async () => {
            await getCoolResistanceInfoByWorkflow()
            await updateTestingIndexs()
            await updateCoolResistanceInfo()
            await updatePowerRecords()
            await updateResistanceRecords()
            await updateTempRiseCommonInfo()
        }

        return {
            title, formBox, editable, beanFieldDef, recordData, workflow, tempRiseCoolResistancebeanFieldDef, tempRiseCoolResistance, currentTempRiseCommonInfo,
            testingPhaseValue, testingPhaseOptions, testingStatusValue, testingStatusOptions, testingIndexValue, testingIndexOptions, isSanRaoZu, resistanceTitle,
           coolingModeValue, coolingModeOptions, powerRecordRowDialogVisible, selectedTempRisePowerRecord, tempRiseTestRecordFieldDef, tempRisePowerConfigRemark,
            isNewDb, channelDefs, currentRecordFieldDef,
           resistanceRecordRowDialogVisible, selectedTempRiseResistanceRecord, resistanceData, tempRiseTestResistanceFieldDef, printing, fieldWidth, tempTestMode,
            tempRiseResistanceTester, tempRiseResistanceTestDate,
            exportRangeSelectDialogVisible, tempRiseResistanceStartTime, tempRiseResistanceTimeRanges, handleStartExport, handleExportResistanceData,
            submit, testingKeyChange, timestampformatter, tempRiseRecordRowDClock, handleUpdateTempRiseRecord, handleUpdateTempRiseResistance, refresh,
            tempRiseResistanceRowDClock, handleExportData, voltageTypeFormatter, handleDeleteSelectionVolvateCurrentInfo, handleVolvateCurrentInfoSelectionChange
        }
    }
})
</script>

<style lang="scss"></style>
