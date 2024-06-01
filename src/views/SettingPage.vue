<template>
  <div class="m-container">
    <bean-detail-head title="数据库设置" :edit="false" :submit="false" @goBack="backHome"></bean-detail-head>
    <div class="m-main">
      <el-form ref="form" :model="dbConfig" label-width="120px" @keyup.enter="onSubmit">
        <el-form-item label="数据库">
          <el-input v-model="dbConfig.database"></el-input>
        </el-form-item>
        <el-form-item label="数据库IP">
          <el-input v-model="dbConfig.host"></el-input>
        </el-form-item>
        <el-form-item label="数据库端口号">
          <el-input v-model="dbConfig.port" placeholder="请输入数据库端口号"></el-input>
        </el-form-item>
        <el-form-item label="数据库帐户">
          <el-input v-model="dbConfig.user"></el-input>
        </el-form-item>
        <el-form-item label="数据库密码">
          <el-input v-model="dbConfig.password" type="password"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSubmit">确认</el-button>
          <el-button @click="backHome">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
    <!--    <div class="mp-footer"> </div>-->
  </div>
</template>

<script lang="ts">
  import { defineComponent, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { configuration, writeConfig } from '@renderer/utils/config'
  import { ConfigDatabaseDef } from '../../types'
  import { ElMessage } from 'element-plus'
  import BeanDetailHead from '@renderer/components/CommonlHeader.vue'
  import { getLogger } from '@renderer/utils/logger'
  import { reInitPool } from '@renderer/utils/database'

  export default defineComponent({
    components: { BeanDetailHead },
    setup() {
      const logger = getLogger('setting-page')
      const router = useRouter()

      const dbConfig = reactive<ConfigDatabaseDef>({
        host: '',
        port: 0,
        user: '',
        password: '',
        database: ''
      })
      const form = ref<HTMLFormElement>(null)

      const backHome = () => {
        router.push('/')
      }

      const onSubmit = () => {
        logger.debug(`submit, db setting is ${JSON.stringify(dbConfig)}`)
        configuration.database.database = dbConfig.database
        configuration.database.port = dbConfig.port
        configuration.database.user = dbConfig.user
        configuration.database.password = dbConfig.password
        configuration.database.host = dbConfig.host
        console.log(JSON.stringify(configuration))
        writeConfig()
        reInitPool() // 数据库配置变化了，要重新创建连接池
        ElMessage({ message: '设置提交成功！', type: 'success' })
        router.push('/')
      }

      onMounted(() => {
        dbConfig.database = configuration.database.database
        dbConfig.port = configuration.database.port
        dbConfig.user = configuration.database.user
        dbConfig.password = configuration.database.password
        dbConfig.host = configuration.database.host
      })

      return { backHome, onSubmit, dbConfig, form }
    }
  })
</script>
