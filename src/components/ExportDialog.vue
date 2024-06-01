<template>
  <el-button type="primary" @click="centerDialogVisible = true">生成报告</el-button>

  <el-dialog v-model="centerDialogVisible" title="生成报告" width="30%" destroy-on-close center>
    <el-form label-width="120px">
      <el-form-item label="选择报告模板：">
        <el-select v-model="template" placeholder="选择报告模板">
          <el-option v-for="item in templates" :key="item.id" :label="item.path" :value="item.path"> </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取消</el-button>
        <!-- <el-button type="primary" @click="centerDialogVisible = false">Confirm</el-button> -->
        <el-button type="primary" @click="startExport">导出</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts">
  import { ElMessageBox } from 'element-plus'
  import { defineComponent, reactive, ref, toRefs, watch } from 'vue'

  export default defineComponent({
    emits: ['onVisibleChange', 'onExportStart'],
    setup(_props, ctx) {
      const state = reactive({
        template: '常规出厂试验报告模板.xls',
        templates: [
          { id: 1, path: '常规出厂试验报告模板.xls' },
          { id: 2, path: 'template1.xlsx' },
          { id: 3, path: 'zz.xlsx' }
        ]
      })

      const centerDialogVisible = ref(false)

      watch(centerDialogVisible, () => {
        ctx.emit('onVisibleChange', centerDialogVisible.value)
      })

      const startExport = () => {
        console.log(`select template is ${state.template}`)
        if (state.template === '') {
          ElMessageBox({
            type: 'warning',
            message: '请选择导出模板！'
          })
          return
        }
        ctx.emit('onExportStart', state.template)
        centerDialogVisible.value = false
      }

      return {
        centerDialogVisible,
        startExport,
        ...toRefs(state)
      }
    }
  })
</script>

<style lang="scss"></style>
