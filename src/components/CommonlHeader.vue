<template>
  <div class="m-header">
    <h1 style="display: inline-block">{{ title }}</h1>
    <el-button-group style="float: right">
      <!--      icon="el-icon-back"-->
      <el-button type="primary" @click="goBack"> 返回</el-button>
      <el-button v-if="edit" type="primary" icon="el-icon-edit-outline" @click="switchEdit">
        切换编辑状态
      </el-button>
      <el-button v-if="submit" type="primary" @click="onSubmit"> 提交 </el-button>
    </el-button-group>
    <el-divider></el-divider>
  </div>
</template>

<script lang="ts">
  import { defineComponent, onMounted, reactive, toRefs } from 'vue'

  export default defineComponent({
    name: 'BeanDetailHead',
    props: {
      title: {
        type: String,
        required: true
      },
      edit: {
        type: Boolean,
        default: true
      },
      submit: {
        type: Boolean,
        default: true
      }
    },
    emits: ['goBack', 'switchEdit', 'onSubmit'],
    setup(props, ctx) {
      const state = reactive({
        goBack: () => {
          ctx.emit('goBack')
        },
        switchEdit: () => {
          ctx.emit('switchEdit')
        },
        onSubmit: () => {
          ctx.emit('onSubmit')
        }
      })
      onMounted(() => {
        console.log('enableEdit?', props.edit)
        console.log('enableSubmit?', props.submit)
        console.log('title?', props.title)
      })

      return toRefs(state)
    }
  })
</script>

<style scoped></style>
