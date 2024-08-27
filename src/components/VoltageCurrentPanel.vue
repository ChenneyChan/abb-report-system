<template>
    <div class="m-data-header" v-if="false">
        <h2 style="width: 200px; display: inline-block">{{ title }}</h2>
        <div class="m-float-right">
            <el-button-group>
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

    <div class="key-field">
        <el-table :data="voltageCurrents" style="width: 100%" @row-dblclick="voltageCurrentRowDClock">
            <!-- <el-table-column :prop="field.name" :label="field.routine_desc" width="100" v-show="!field.key"  v-for="(field, index) in tempRiseTestResistanceFieldDef"/> -->
            <!-- <el-table-column prop="load_type" label="空负载类型" width="120" /> -->
            <el-table-column prop="tapping_position" label="试验位置" width="100" />
            <el-table-column prop="temperature" label="试验时温度（℃）" width="100" v-if="testType === '负载'" />
            <el-table-column label="测量电压有效值（V）">
                <el-table-column prop="uab" label="Uab" width="100" />
                <el-table-column prop="ubc" label="Ubc" width="100" />
                <el-table-column prop="uca" label="Uca" width="100" />
                <el-table-column prop="uabc" label="U平均" width="100" />
            </el-table-column>
            <el-table-column label="测量电压平均值（V）" v-if="testType === '空载'">
                <el-table-column prop="puab" label="Uab" width="100" />
                <el-table-column prop="pubc" label="Ubc" width="100" />
                <el-table-column prop="puca" label="Uca" width="100" />
                <el-table-column prop="puabc" label="U平均" width="100" />
            </el-table-column>
            <el-table-column label="施加电流有效值（A）">
                <el-table-column prop="ia" label="Ia" width="100" />
                <el-table-column prop="ib" label="Ib" width="100" />
                <el-table-column prop="ic" label="Ic" width="100" />
                <el-table-column prop="iabc" label="I平均" width="100" />
            </el-table-column>
            <el-table-column label="损耗（W）" v-if="testType != '感应'">
                <el-table-column prop="pa" label="P1" width="100" />
                <el-table-column prop="pb" label="P2" width="100" />
                <el-table-column prop="pc" label="P3" width="100" />
                <el-table-column prop="p" label="P总" width="100" />
            </el-table-column>
            <el-table-column prop="fu" label="频率（Hz）" width="120" />
            <el-table-column prop="induction_time" label="试验持续时间（秒）" width="160" v-if="testType == '感应'" />
        </el-table>
    </div>

    <el-dialog v-model="dialogShow" title="功率分析仪详细数据" width="60%">
        <div ref="formBox">
            <el-form label-position="right" label-width="200px" :model="selectedVoltageCurrent" class="m-font-default"
                size="default">
                <el-row :gutter="20">
                    <el-col v-for="(field, index) in beanFieldDef"
                        v-show="(field.routine_desc !== 'none' && field.routine_desc !== '空负载类型') && (testType == '感应' || (testType != '感应' && field.routine_desc !== '感应时间(秒)'))"
                        :key="index" :span="12" :lg="8">
                        <el-form-item
                            :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
                            :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
                            style="margin-bottom: 14px">
                            <el-input v-model="selectedVoltageCurrent[field.name]"
                                :disabled="field.key || field.parent_key" />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <el-divider />
        </div>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="dialogShow = false">取消</el-button>
                <el-button type="primary" @click="handleUpdate()">提交</el-button>
            </span>
        </template>
    </el-dialog>


</template>

<script lang="ts">
import { ExperimentDataFieldDef } from '@renderer/types';
import { DCResistanceNew } from '@renderer/utils/bean/d-c-resistance-new';
import { VoltageCurrent, VoltageCurrentDef, VoltageCurrentFieldsDef } from '@renderer/utils/bean/voltage-current';
import { getLogger } from '@renderer/utils/logger';
import { ElMessage } from 'element-plus';
import { defineComponent, nextTick, onBeforeMount, onMounted, ref, watch } from 'vue'

export default defineComponent({
    name: 'VoltageCurrentPanel',
    props: {
        workflow_id: {
            type: String
        },
        recordType: {
            type: Number,
            default: 1
        },
        testType: {
            type: String,
            default: '空载'
        }
    },
    emits: ['onEditDone'],
    setup(props, ctx) {
        const logger = getLogger('voltage-current')

        const formBox = ref<HTMLDivElement>(null)

        const editable = ref(false)

        const title = ref('功率分析仪数据')

        const beanFieldDef = ref<ExperimentDataFieldDef[]>(VoltageCurrentFieldsDef)

        const submit = () => {
            ctx.emit('onEditDone', "")
            editable.value = false
            for (var item of voltageCurrents.value) {
                if (item.workflow_id && item.workflow_id != '') {
                    VoltageCurrent.updateDb(item, (err) => {
                        if (err) {
                            ElMessage.error(`提交失败，失败记录关键字：${item.tapping_position}！`)
                        } else {
                            ElMessage.success(`提交成功：${item.tapping_position}！`)
                        }
                    })
                } else {
                    item.workflow_id = props.workflow_id
                    VoltageCurrent.insertDb(item, (err) => {
                        if (err) {
                            ElMessage.error(`提交失败，失败记录关键字：${item.tapping_position}！`)
                            item.workflow_id = ''
                        } else {
                            ElMessage.success(`提交成功：${item.tapping_position}！`)
                        }
                    })
                }
            }
        }

        const voltageCurrents = ref<VoltageCurrentDef[]>([])
        const selectedVoltageCurrent = ref<VoltageCurrentDef>(new VoltageCurrentDef())
        const dialogShow = ref<boolean>(false)

        const updateData = () => {
            VoltageCurrent.getByWorkflowIdAndType(props.workflow_id, props.testType).then(async (vs) => {
                var _vs = vs
                if (_vs == null) {
                    _vs = []
                }
                if (props.testType === '空载') {
                    var v1 = _vs.find((v) => v.tapping_position === '100%')
                    if (!v1) {
                        v1 = new VoltageCurrentDef()
                        // v1.workflow_id = props.workflow_id
                        v1.load_type = '空载'
                        v1.tapping_position = '100%'
                    }
                    var v2 = _vs.find((v) => v.tapping_position === '110%')
                    if (!v2) {
                        v2 = new VoltageCurrentDef()
                        // v2.workflow_id = props.workflow_id
                        v2.load_type = '空载'
                        v2.tapping_position = '110%'
                    }
                    var v3 = _vs.find((v) => v.tapping_position === '90%')
                    if (!v3) {
                        v3 = new VoltageCurrentDef()
                        // v3.workflow_id = props.workflow_id
                        v3.load_type = '空载'
                        v3.tapping_position = '90%'
                    }
                    _vs = [v3, v1, v2]
                } else if (props.testType === '负载') {
                    var key = props.recordType == 1 ? "最大" : "高-低"
                    var v1 = _vs.find((v) => v.tapping_position === key)
                    if (!v1) {
                        v1 = new VoltageCurrentDef()
                        // v1.workflow_id = props.workflow_id
                        v1.load_type = '负载'
                        v1.tapping_position = key
                    }

                    key = props.recordType == 1 ? "最小" : "高-低1"
                    var v2 = _vs.find((v) => v.tapping_position === key)
                    if (!v2) {
                        v2 = new VoltageCurrentDef()
                        // v2.workflow_id = props.workflow_id
                        v2.load_type = '负载'
                        v2.tapping_position = key
                    }

                    key = props.recordType == 1 ? "额定" : "高-低2"
                    var v3 = _vs.find((v) => v.tapping_position === key)
                    if (!v3) {
                        v3 = new VoltageCurrentDef()
                        // v3.workflow_id = props.workflow_id
                        v3.load_type = '负载'
                        v3.tapping_position = key
                    }
                    _vs = [v1, v2, v3]
                } else if (props.testType === '感应') {
                    var v1 = _vs.length > 0 ? _vs[0] : null
                    if (!v1) {
                        v1 = new VoltageCurrentDef()
                        // v1.workflow_id = props.workflow_id
                        v1.load_type = props.testType
                        v1.tapping_position = '感应'
                    }
                    _vs = [v1]
                }

                if (props.testType === '负载') {
                    var temperature: number = null
                    var resistances = await DCResistanceNew.getByWorkflowId(props.workflow_id)
                    if (resistances != null && resistances.length > 0) {
                        var firstTapping = resistances.filter((v) => v.Tapping === '1')
                        temperature = (firstTapping != null && firstTapping.length > 0) ? firstTapping[0].Temperature : null
                    }
                    _vs.forEach(v => v.temperature = temperature)
                }

                // voltageCurrents.value = _vs.filter((v)=>v.tapping_position != '')
                voltageCurrents.value = _vs
            })
        }

        onBeforeMount(() => {
            console.log('VoltageCurrentPanel workflow_id = ' + props.workflow_id)
            if (props.workflow_id != null && props.workflow_id != undefined && props.workflow_id.length > 0) {
                updateData()
            }
        })

        onMounted(() => {
            nextTick(() => {
                if (formBox.value != null) {
                    // console.log(formBox.value)
                    const labelDoms = formBox.value.querySelectorAll('label.el-form-item__label')
                    logger.info(`label count ${labelDoms.length}`)
                    labelDoms.forEach((l) => {
                        l.classList.add('form-item-font')
                    })
                }
            })
        })

        watch(() => props.workflow_id, (newValue, oldValue) => {
            logger.info(`workflow id change ${newValue}`)
            updateData()
        })

        watch(() => props.recordType, (newValue, oldValue) => {
            logger.info(`recordType change ${newValue}`)
            updateData()
        })

        const voltageCurrentRowDClock = (row: VoltageCurrentDef) => {
            selectedVoltageCurrent.value = row
            dialogShow.value = true
        }

        const handleUpdate = () => {
            var item = selectedVoltageCurrent.value
            if (item.workflow_id && item.workflow_id != '') {
                VoltageCurrent.updateDb(item, (err) => {
                    if (err) {
                        ElMessage.error(`提交失败，失败记录关键字：${item.tapping_position}！`)
                    } else {
                        ElMessage.success(`提交成功：${item.tapping_position}！`)
                    }
                })
            } else {
                item.workflow_id = props.workflow_id
                VoltageCurrent.insertDb(item, (err) => {
                    if (err) {
                        ElMessage.error(`提交失败，失败记录关键字：${item.tapping_position}！`)
                        item.workflow_id = ''
                    } else {
                        ElMessage.success(`提交成功：${item.tapping_position}！`)
                    }
                })
            }
            dialogShow.value = false
        }

        return { title, formBox, editable, beanFieldDef, voltageCurrents, selectedVoltageCurrent, dialogShow, voltageCurrentRowDClock, submit, handleUpdate }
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