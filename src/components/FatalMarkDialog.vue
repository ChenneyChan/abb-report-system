<template>
  <el-dialog v-model="dialogFormVisible" title="异常备注" width="600px">
    <el-form :model="form">
      <el-form-item label="异常">
        <el-input
          v-model="form.fatalMark"
          :autosize="{ minRows: 2, maxRows: 4 }"
          type="textarea"
          placeholder="Please input"
        >
        </el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleClear">清除</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts">
  import { WorkflowDef } from '@renderer/types'
  import { defineComponent, ref } from 'vue'
  export default defineComponent({
    emits: ['update'],
    setup(_props, ctx) {
      const form = ref({
        fatalMark: '',
        workflowId: ''
      })
      const dialogFormVisible = ref(false)
      let workflowShow = null as unknown as WorkflowDef

      const showDialog = (workflow: WorkflowDef) => {
        console.log(`show fatal mark dialog, workflowId = ${workflow.ID}, currentFatal = ${workflow.FatalMark}`)
        workflowShow = workflow
        form.value.fatalMark = workflow.FatalMark
        form.value.workflowId = workflow.ID
        dialogFormVisible.value = true
      }

      const handleConfirm = () => {
        dialogFormVisible.value = false
        ctx.emit('update', form.value.fatalMark, workflowShow)
      }

      const handleClear = () => {
        dialogFormVisible.value = false
        ctx.emit('update', '', workflowShow)
      }

      return {
        form,
        dialogFormVisible,
        showDialog,
        handleConfirm,
        handleClear
      }
    }
  })
</script>

<style></style>
