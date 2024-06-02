<template>
  <div style="height: 100%; background-color: #6c7e93; padding-top: 150px; box-sizing: border-box">
    <!--flex弹性盒子模型，justify-content：主抽 -->
    <div style="display: flex; justify-content: center; margin-top: 0" class="m-font-default">
      <el-card style="width: 500px">
        <template #header>
          <div style="width: 100%; display: flex; justify-content: center">
            <h1>登录</h1>
          </div>
        </template>
        <div class="login-form">
          <el-form
            ref="form"
            :model="user"
            :rules="rules"
            status-icon
            label-width="120px"
            label-position="top"
            @keypress.enter="submitForm"
          >
            <el-form-item label="用户名" prop="username">
              <el-select v-model="user.username" placeholder="请选择">
                <el-option v-for="u in users" :key="u.id" :label="u.name" :value="u.name"> </el-option>
              </el-select>
            </el-form-item>
            <!-- <el-form-item label="用户名" prop="username">
              <el-input v-model="user.username"></el-input>
            </el-form-item> -->
            <el-form-item label="密码" prop="password">
              <el-input v-model="user.password" type="password"></el-input>
            </el-form-item>
            <el-divider></el-divider>
            <el-form-item>
              <el-button type="primary" style="width: 100%" @click="submitForm"> 登录 </el-button>
            </el-form-item>
            <!--            <el-form-item>-->
            <!--              <el-button style="width: 100%" type="primary" plain @click="resetForm"> 清除 </el-button>-->
            <!--            </el-form-item>-->
            <el-form-item>
              <el-button style="width: 100%" type="primary" plain @click="gotoDBSetting"> 配置 </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
    </div>
  </div>
</template>
<script lang="ts">
  import { defineComponent, nextTick, onMounted, ref } from 'vue'
  import { UserInfo, UserInfoInstance } from '@renderer/utils/bean/userInfo'
  import { ElMessage } from 'element-plus'
  import { useRouter } from 'vue-router'
  import { useStore } from 'vuex'
  import { dataFormat } from '@renderer/utils'
  import { getLogger } from '@renderer/utils/logger'
  import type { FormRules } from 'element-plus'

  export default defineComponent({
    setup() {
      const logger = getLogger('login-page')
      const form = ref(null)
      const store = useStore()
      const userData = {
        username: '',
        password: ''
      }
      const user = ref(userData)
      const rules = ref<FormRules>({
        username: [
          {
            required: true,
            message: '请输入账户名',
            trigger: 'blur'
          },
          {
            min: 4,
            max: 20,
            message: '用户名最少4位',
            trigger: 'blur'
          }
        ],
        password: [
          {
            required: true,
            message: '请输入密码',
            trigger: 'blur'
          }
        ]
      })
      const router = useRouter()
      const users = ref<UserInfo[]>([])

      const doLogin = async () => {
        let result = null as UserInfo[]
        try {
          result = await UserInfoInstance.getByName(userData.username)
        } catch (e) {
          ElMessage({ type: 'error', message: '数据库连接失败！' })
          logger.error(e)
          return
        }
        if (result == null || result.length === 0) {
          ElMessage({ message: '用户名或者密码错误', type: 'error' })
        } else {
          const userInfo = result[0]
          if (userInfo.password !== userData.password) {
            ElMessage({ message: '用户名或者密码错误', type: 'error' })
          } else {
            ElMessage({
              type: 'success',
              message: `欢迎回来， ${
                userInfo.alias != null && userInfo.alias.length != 0 ? userInfo.alias : userInfo.name
              }！`
            })

            const dbInstance = new UserInfoInstance(result[0])
            dbInstance.lastLoginTime = dataFormat(new Date(), 'yyyy-MM-dd HH:mm:ss')
            try {
              const updateResult = await dbInstance.updateDb()
              logger.info(`update result ${JSON.stringify(updateResult)}`)
            } catch (e) {
              ElMessage({ type: 'error', message: '数据库读取失败！' })
              logger.error(e)
              return
            }

            store.commit('updateLoginUser', {
              id: dbInstance.id,
              role: dbInstance.role,
              name: dbInstance.name,
              lastLoginTime: dbInstance.lastLoginTime,
              alias: dbInstance.alias
            } as UserInfo)

            logger.debug('login as ' + dbInstance.name)
            await router.push('/')
          }
        }
      }
      const submitForm = () => {
        form.value.validate((valid) => {
          if (valid) {
            doLogin()
          } else {
            logger.error('error submit, input value is not valid!!')
            // return false
          }
        })
      }
      const resetForm = () => {
        form.value.resetFields()
      }

      const gotoDBSetting = () => {
        router.push('/setting')
      }

      onMounted(() => {
        const promise = UserInfoInstance.getAll(0, 10)
        promise
          .then((userInfos: UserInfo[]) => {
            users.value.push(...userInfos)
          })
          .catch((err) => {
            logger.info(`${err}`)
          })

        nextTick(() => {
          form.value.$el
            .querySelectorAll('label.el-form-item__label')
            .forEach((l) => l.classList.add('login-form-font'))
          form.value.$el.querySelectorAll('.el-select').forEach((l) => l.classList.add('m-w-100'))
        })
      })

      return {
        form,
        user,
        users,
        rules,
        submitForm,
        resetForm,
        gotoDBSetting
      }
    }
  })
</script>

<style lang="scss">
  .login-form-font {
    font-size: 1.4em;
    font-weight: 800;
  }
</style>
