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
    <el-form label-position="right" label-width="200px" :model="formData" class="m-font-default" size="default">
      <el-row :gutter="20">
        <el-col v-for="(field, index) in beanFieldDef" v-show="(recordType === 1 && field.routine_desc !== 'none') ||
          (recordType === 2 && field.hv_spc_desc !== 'none') ||
          (recordType === 3 && field.dlv_desc !== 'none')
          " :key="index" :span="12" :lg="8">
          <el-form-item
            :class="{ 'm-standard-record': field.is_standard, 'm-testing-record': !field.is_standard && !field.key }"
            :label="recordType === 1 ? field.routine_desc : recordType === 2 ? field.hv_spc_desc : field.dlv_desc"
            style="margin-bottom: 14px">
            <el-input v-model="formData[field.name]" :disabled="field.key || field.parent_key" :readonly="!editable"
              v-if="field.is_selector != true" />
            <el-select v-model="formData[field.name]" :disabled="field.key || field.parent_key" :readonly="!editable"
              v-if="field.is_selector == true">
              <el-option v-for="item in field.select_options" :key="item.value" :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, PropType, ref } from 'vue'
import { ExperimentDataFieldDef } from '@renderer/types'

export default defineComponent({
  name: 'RecordDetailPanel',
  props: {
    title: {
      type: String
    },
    beanFieldDef: {
      type: Array as PropType<ExperimentDataFieldDef[]>
    },
    beanData: Object as PropType<any>,
    recordType: {
      type: Number,
      default: 1
    }
  },
  emits: ['onEditDone', 'onRefresh'],
  setup(props, ctx) {
    const formData = computed(() => {
      return props.beanData
    })
    const formBox = ref<HTMLDivElement>(null)

    const editable = ref(false)

    const submit = () => {
      ctx.emit('onEditDone', formData.value)
      editable.value = false
    }

    const refresh = () => {
      ctx.emit('onRefresh')
    }

    onMounted(() => {
      console.log('recordType = ' + props.recordType)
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

    return { formData, formBox, editable, submit, refresh }
  }
})
</script>

<style lang="scss"></style>
