<template>
  <h1>404 Page</h1>
  <el-button @click="backHome">首页</el-button>
</template>

<script lang="ts">
  import { defineComponent } from 'vue'
  import { useRouter } from 'vue-router'

  export default defineComponent({
    setup() {
      const router = useRouter()

      const backHome = () => {
        router.push('/')
      }
      return { backHome }
    }
  })
</script>
