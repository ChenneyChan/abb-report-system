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
    <div ref="formBox">
        <el-form label-position="right" label-width="200px" :model="firstTappingRecord" class="m-font-default"
            size="default">
            <el-row :gutter="20">
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="环境温度(℃)"
                        style="margin-bottom: 14px">
                        <el-input v-model="firstTappingRecord.Temperature" :disabled="false" :readonly="!editable" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" :lg="8">
                    <el-form-item :class="{ 'm-standard-record': false, 'm-testing-record': true }" label="高压侧最大不平衡率(%)"
                        style="margin-bottom: 14px">
                        <el-input v-model="firstTappingRecord.MaxError" :disabled="false" :readonly="!editable" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <el-divider />
    </div>

    <div class="key-field">
        <el-table :data="recordData" style="width: 100%" @row-dblclick="rowRecordRowDClock" border>
            <el-table-column prop="Winding" label="绕组" width="140" />
            <el-table-column prop="Tapping" label="分接" width="140" />
            <el-table-column prop="AB" label="RAB（Ω）" width="140" />
            <el-table-column prop="BC" label="RBC（Ω）" width="140" />
            <el-table-column prop="CA" label="RCA（Ω）" width="140" />
        </el-table>
    </div>
    <el-dialog v-model="dialogVisible" title="分接数据明细" width="1000px">
        <el-form label-position="right" label-width="120px" :model="selectedRecord" class="m-font-default"
            size="default">
            <el-row :gutter="20">
                <el-col v-for="(field, index) in beanFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
                    (recordType === 2 && field.hv_spc_desc !== 'none') ||
                    (recordType === 3 && field.dlv_desc !== 'none')
                    " :key="index" :span="12" :lg="8">
                    <el-form-item
                        :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                        :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                        style="margin-bottom: 14px">
                        <el-input v-model="selectedRecord[field.name]" :disabled="field.key || field.parent_key" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="dialogVisible = false">退出</el-button>
                <el-button type="primary" @click="handleUpdateRecord">提交修改</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script lang="ts">
import { ExperimentDataFieldDef, WorkflowDef } from '@renderer/types';
import { defineComponent, nextTick, onBeforeMount, onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus';
import { getLogger } from '@renderer/utils/logger';
import { useStore } from 'vuex';
import { MysqlError, OkPacket } from 'mysql';
import { DCResistanceNew, DCResistanceNewDef, DCResistanceNewFieldsDef } from '@renderer/utils/bean/d-c-resistance-new';
import { isNumber } from 'element-plus/es/utils/types.mjs';

export default defineComponent({
    name: 'VoltageRatioPanel',
    props: {
        workflow_id: {
            type: String
        },
        recordType: {
            type: Number,
            default: 1
        }
    },
    emits: ['onEditDone'],
    setup(props, ctx) {
        var logger = getLogger('direct-resistance')
        const formBox = ref<HTMLDivElement>(null)

        const editable = ref(false)

        const title = ref('直流电阻')

        const store = useStore()
        const workflow = ref<WorkflowDef>(null)

        const dialogVisible = ref(false)
        const beanFieldDef = ref<ExperimentDataFieldDef[]>(DCResistanceNewFieldsDef)
        const recordData = ref<DCResistanceNewDef[]>([])
        const selectedRecord = ref<DCResistanceNewDef>(new DCResistanceNewDef())
        const firstTappingRecord = ref<DCResistanceNewDef>(new DCResistanceNewDef())

        const submit = () => {
            DCResistanceNew.updateDb(firstTappingRecord.value, (err: MysqlError | null, result?: OkPacket) => {
                if (err) {
                    ElMessage.error('数据更新失败！')
                } else {
                    ElMessage.success('提交成功!')
                }
            })
            ctx.emit('onEditDone', "")
            editable.value = false
        }

        const updateRecords = async () => {
            firstTappingRecord.value = new DCResistanceNewDef()
            var _vs = await DCResistanceNew.getByWorkflowId(workflow.value.ID)
            if (_vs == null || _vs.length == 0) {
                recordData.value = null
            } else {
                _vs.forEach(v => {
                    if (v.Tapping == '1')
                        firstTappingRecord.value = v
                });
                _vs.sort((a: DCResistanceNewDef, b: DCResistanceNewDef) => {
                    if (a.Winding === '高压') {
                        if (b.Winding !== '高压') {
                            return -1
                        }
                    } else if (a.Winding === '低压一') {
                        if (b.Winding === '高压') {
                            return 1
                        } else if (b.Winding === '低压二') {
                            return -1
                        }
                    } else if (a.Winding === '低压二') {
                        if (b.Winding != '低压二') {
                            return 1
                        }
                    }
                    if (isNumber(a.Tapping) && isNumber(b.Tapping)) {
                        return parseInt(a.Tapping) - parseInt(b.Tapping)
                    }
                    if (isNumber(a.Tapping)) {
                        return -1
                    }
                    return 1
                })
                recordData.value = _vs
            }
        }

        onBeforeMount(() => {
            workflow.value = store.getters.workflowForRecords as WorkflowDef
            console.log('voltageRatio workflow_id = ' + workflow.value.ID)
            updateRecords()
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


        const rowRecordRowDClock = (row: DCResistanceNewDef) => {
            logger.info(row)
            selectedRecord.value = row
            dialogVisible.value = true
        }

        const handleUpdateRecord = () => {
            if (selectedRecord.value == null) {
                return
            }
            DCResistanceNew.updateDb(selectedRecord.value, (err: MysqlError | null, result?: OkPacket) => {
                if (err) {
                    ElMessageBox.alert("数据刷新失败，请检查后重试");
                } else {
                    ElMessage.success({
                        message: '数据刷新成功',
                    })
                    dialogVisible.value = false
                    updateRecords()
                }
            })
        }

        const refresh = () => {
            updateRecords()
        }

        return {
            title, formBox, editable, beanFieldDef, recordData, dialogVisible, selectedRecord, firstTappingRecord,
            submit, rowRecordRowDClock, handleUpdateRecord, refresh
        }
    }
})
</script>

<style lang="scss">
.form-item-font {
    width: 100%;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-left: 10px;

    &:hover {
        overflow: auto;
        text-overflow: clip;
        white-space: break-spaces;
    }
}

.m-data-header {
    height: 80px;
}
</style>