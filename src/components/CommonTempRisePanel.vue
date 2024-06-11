<template>
    <div class="m-data-header">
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

    <div ref="formBox" v-for="(config, index) in configs">
        <el-form label-position="right" label-width="200px" :model="config" class="m-font-default"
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
                        <el-input v-model="config[field.name]" :disabled="field.key || field.parent_key"
                            :readonly="!editable" />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <el-divider />
    </div>
</template>

<script lang="ts">
import { ExperimentDataFieldDef } from '@renderer/types';
import { defineComponent, nextTick, onMounted, ref } from 'vue'
import { CommonTempRiseConfigDef, CommonTempRiseConfigFieldsDef, CommonTempRiseConfig } from '@renderer/utils/bean/common-temp-rise-config';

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
        const formBox = ref<HTMLDivElement>(null)

        const editable = ref(false)

        const title = ref('常规温升')

        const beanFieldDef = ref<ExperimentDataFieldDef[]>(CommonTempRiseConfigFieldsDef)

        const submit = () => {
            ctx.emit('onEditDone', "")
            editable.value = false
        }

        const configs = ref<CommonTempRiseConfigDef[]>([])

        onMounted(() => {
            console.log('CommonTempRisePanel workflow_id = ' + props.workflow_id)
            CommonTempRiseConfig.getByWorkflowId(props.workflow_id).then((vs) => {
                var _vs = vs
                if (_vs == null || _vs.length == 0) {
                    _vs = [new CommonTempRiseConfigDef()]
                }
                configs.value = _vs
            })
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

        return { title, formBox, editable, beanFieldDef, configs, submit }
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