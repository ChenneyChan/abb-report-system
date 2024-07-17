<template>
  <div ref="mainView" class="mp-container">
    <div class="mp-header">
      <h1 style="margin-bottom: 10px" class="m-unselectable">工作令</h1>
      <div style="min-width: 800px">
        <!--      <el-button type='primary'-->
        <!--                 @click="goBack" icon="Back">返回-->
        <!--      </el-button>-->
        <el-button type="primary" icon="CirclePlus" @click="startImport"> 新建工作令 </el-button>
        <el-button v-if="isManager" type="warning" icon="Delete" @click="handleDeleteSelect">
          删除所选
        </el-button>

        <el-button type="warning" icon="Download" @click="handleExportFatals"> 导出异常记录 </el-button>
        <el-button type="primary" icon="SwitchButton" @click="handleLogout()"> 退出登录 </el-button>
        <!-- <el-button type="warning" icon="Error" @click="doTest">测试</el-button> -->
        <el-button type="warning" icon="Setting" @click="router.push('/setting')"> 设置 </el-button>
        <!-- <el-button type="warning" icon="CopyDocument" @click="handleCopyTicked"> 复制工作令 </el-button> -->
        <!-- <el-button type="warning" icon="Printer" v-loading.fullscreen.lock="printing" @click="handlePrintTicked">
          打印
        </el-button> -->

        <div class="search-from">
          <el-date-picker
            v-model="dateFilter"
            type="date"
            placeholder="过滤日期"
            format="YYYY/MM/DD"
            value-format="YYYY-MM-DD"
            style="margin-right: 5px"
            @change="handleDateChange"
          >
          </el-date-picker>
          <!-- <el-checkbox class="m-font-default" border label="时间过滤"></el-checkbox> -->
          <el-checkbox
            class="m-font-default"
            border
            style="margin-right: 5px"
            label="过滤异常记录"
            @change="handleFilterFatal"
          >
          </el-checkbox>
          <el-input
            v-model.trim="searchParams.key"
            placeholder="请输入内容"
            class="input-with-select m-font-default"
            @keyup.enter="onSearch"
          >
            <template #prepend>
              <el-select v-model="searchParams.field" placeholder="请选择" style="width: 140px">
                <el-option label="工作令编号" value="ID" />
                <el-option label="图号" value="No" />
                <el-option label="计算单号" value="CAL" />
                <el-option label="型号" value="Type" />
              </el-select>
            </template>
            <template #append>
              <el-button type="primary" icon="Search" @click="onSearch"> 查询</el-button>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <!--    <el-divider></el-divider>-->

    <div ref="tableContainer" class="mp-main">
      <el-table
        ref="multipleTable"
        :data="workflow"
        :height="tableHeight"
        border
        highlight-current-row
        tooltip-effect="dark"
        @selection-change="handleSelectionChange"
        @cell-dblclick="handleDoubleClick"
        @cell-click="handleClick"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column prop="ID" label="编号" width="160" />
        <el-table-column prop="WorkflowType" label="工作令类型" width="140" />
        <el-table-column prop="Remark" label="备注" width="140" />
        <el-table-column prop="RatedPower" label="额定容量" width="" />
        <el-table-column prop="RatedVoltageHv" label="高压侧额定电压" width="" />
        <el-table-column prop="RatedVoltageLv" label="低压侧额定电压" width="" />
        <el-table-column prop="RatedVoltageInterval" label="分接" width="120" />
        <el-table-column prop="RatedCurrentHv" label="高压侧额定电流" width="" />
        <el-table-column prop="RatedCurrentLv" label="低压侧额定电流" width="" />
        <el-table-column prop="No" label="图号" width="130" />
        <el-table-column prop="Date" label="试验日期" width="180" />
        <el-table-column prop="CAL" label="计算单号" width="180" />
        <el-table-column prop="Type" label="型号" width="140" />
        <el-table-column prop="Phase" label="相数" width="" />
        <el-table-column prop="Frequency" label="频率" width="" />
        <el-table-column prop="CONNSymbol" label="联结组别" width="" />
        <el-table-column prop="CoolingType" label="冷却方式" width="" />
        <el-table-column prop="Location" label="使用条件" width="" />
        <el-table-column prop="InsulationLevel" label="绝缘水平" width="150" />
        <el-table-column prop="InsulationClass" label="绝缘等级" width="" />
        <el-table-column prop="TecnicalStandard" label="参考标准" width="360" />
        <el-table-column prop="CoreTempRise" label="铁芯温升(K)" width="" />
        <el-table-column prop="HWTempRise" label="高压线圈温升(K)" width="" />
        <el-table-column prop="LWTempRise" label="低压线圈温升(K)" width="" />
        <el-table-column prop="YWTempRise" label="低压线圈温升2(K)" width="" />
        <el-table-column prop="SoundLevel" label="变压器噪声(dB)" width="" />
        <el-table-column prop="PartialDischarge" label="局放(pc)" width="" />

        <el-table-column prop="ProtectionDegree" label="防护等级" width="" />
        <el-table-column prop="FirstOrderNo" label="图号的首次工作令" width="" />
        <el-table-column prop="RefTemperature" label="参考温度" width="" />
        <el-table-column prop="ResistanceHW" label="75°时高压线圈电阻(Ω)" width="" />
        <el-table-column prop="ResistanceLW" label="75°时低压线圈电阻(Ω)" width="" />
        <el-table-column prop="LoadLosses75S" label="75°负载损耗(W)" width="" />
        <el-table-column prop="LoadLosses145S" label="参考温度负载损耗(W)" width="" />
        <el-table-column prop="NoLoadLossesS" label="空载损耗(W)" width="" />
        <el-table-column prop="TotalLosses75S" label="75°总损耗(W)" width="" />
        <el-table-column prop="TotalLosses145S" label="参考温度总损耗(W)" width="" />
        <el-table-column prop="ImpedanceS" label="阻抗(%)" width="" />
        <el-table-column prop="NoLoadCurrentS" label="空载电流(%)" width="" />

        <el-table-column prop="ResistanceAO" label="AO结构电阻(Ω)" width="120" />
        <el-table-column prop="ResistanceBO" label="BO结构电阻(Ω)" width="120" />
        <el-table-column prop="ResistanceCO" label="CO结构电阻(Ω)" width="120" />
        <el-table-column prop="Operator" label="操作员" width="" />
        <el-table-column prop="HVMaterial" label="高压材质" width="" />
        <el-table-column prop="LVMaterial" label="低压材质" width="" />
        <el-table-column fixed="right" label="操作" :width="320">
          <template #default="scope">
            <el-button type="primary" size="small" text @click="handleGotoData(scope.row)"> 测量数据 </el-button>
            <el-button type="primary" size="small" text @click="handleGotoEdit(scope.row)"> SL数据 </el-button>
            <el-button type="primary" size="small" text @click="handlePreview(scope.row)"> 结果预览 </el-button>
            <el-button
              type="primary"
              size="small"
              text
              :class="{ 'm-fatal': scope.row.FatalMark != null && scope.row.FatalMark !== '' }"
              @click="handleShowFatalMark(scope.row)"
            >
              异常备注
            </el-button>
            <!--            <el-button v-if="isManager" type="text" size="small" @click="handleDelete(scope.row)"> 删除</el-button>-->
            <el-popover placement="top-start" trigger="hover" :width="isManager ? 192 : 90">
              <el-button-group>
                <el-button
                  v-loading.fullscreen.lock="printing"
                  element-loading-text="打印中..."
                  type="primary"
                  size="small"
                  @click="handlePrint(scope.row)"
                >
                  打印
                </el-button>
                <el-button type="primary" size="small" @click="handleCopy(scope.row)">复制</el-button>
                <el-button v-if="isManager" type="danger" size="small" @click="handleDelete(scope.row)">
                  删除
                </el-button>
              </el-button-group>
              <template #reference>
                <el-button size="small" type="primary" text>其他操作</el-button>
              </template>
            </el-popover>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="mp-footer">
      <div class="m-float-right m-row">
        <el-pagination
          background
          :current-page="currentPage"
          :page-sizes="pageSizes"
          :page-size="pageSize"
          layout="sizes, prev, pager, next"
          :total="totalSize"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="导入工作令" width="30%">
      <strong>工作令类别：</strong>
      <el-select v-model="workflowType">
        <el-option v-for="type in workflowTypes" :key="type.value" :label="type.label" :value="type.value"></el-option>
      </el-select>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="importWorkflow">开始导入</el-button>
        </span>
      </template>
    </el-dialog>
    <DataPreviewCheckDialog ref="previewCheckDialogRef"></DataPreviewCheckDialog>
    <FatalMarkDialog ref="fatalMarkDialog" @update="handleUpdateFatalMark"></FatalMarkDialog>
  </div>
</template>

<script lang="ts">
  import { ComponentPublicInstance, defineComponent, h, onBeforeUpdate, onMounted, onBeforeMount, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useStore } from 'vuex'
  import Workflow from '../utils/bean/workflow'
  import WorkflowDbOp from '../utils/database/workflow-db-op'
  import { WorkflowDef } from '@renderer/types'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Pagination, FilterKey } from '@renderer/types'
  import { configuration, initConfig, writeConfig } from '@renderer/utils/config'
  import { getLogger } from '@renderer/utils/logger'
  import { exportFatalRecords, printWorkflow } from '@renderer/utils/printer'
  import { UserInfo } from '@renderer/utils/bean/userInfo'
  import DataPreviewCheckDialog from '@renderer/components/DataPreviewCheckDialog.vue'
  import FatalMarkDialog from '@renderer/components/FatalMarkDialog.vue'
  import workflowDbOp from '../utils/database/workflow-db-op'
  import { dataFormat } from '@renderer/utils'

  const { dialog } = require("@electron/remote")

  export default defineComponent({
    name: 'MainPage',
    components: { DataPreviewCheckDialog, FatalMarkDialog },
    setup() {
      const logger = getLogger('main-page')
      const router = useRouter()
      const store = useStore()

      const name = ref('Cheney')
      const workflow = ref([] as WorkflowDef[])
      const pageSizes = ref([5, 10, 20, 50, 100])
      const pageSize = ref(10)
      const totalSize = ref(100)
      const currentPage = ref(1)
      const loading = ref(false)
      const searchParams = ref({
        key: '',
        field: 'ID'
      })
      const dialogVisible = ref(false)
      const workflowType = ref('双绕组')
      const workflowTypes = ref([
        { value: '双绕组', label: '双绕组' },
        { value: '三绕组', label: '三绕组' },
        // { value: '水冷产品', label: '水冷产品' }
      ])

      const isManager = ref(false) // 是否是管理员登录，非管理员不能删除工作令

      const previewCheckDialogRef = ref<InstanceType<typeof DataPreviewCheckDialog> | null>(null);
      const fatalMarkDialog = ref<any>(null)

      const dateFilter = ref('')
      let enableQueryKey = false // 是否根据关键字过滤，类型、图号、工单号
      let enableFilterByFatal = false // 是否过滤异常记录
      let enbaleFilterByDate = false // 是否指定查询日期

      let tableContainer = ref<HTMLDivElement>(null)
      let multipleTable = ref<ComponentPublicInstance>(null)
      let mainView = ref<HTMLDivElement>(null)
      let dataContainer = ref<ComponentPublicInstance>(null)

      let selectItems = [] as WorkflowDef[]

      const goBack = () => {
        router.push('/')
      }

      /**
       * 根据用户的选择，生成DB查询过滤条件
       */
      const prepareFilterCondition = () => {
        let dbCondition = ''
        if (!enableQueryKey && !enableFilterByFatal && !enbaleFilterByDate) {
          const today = dataFormat(new Date(), 'yyyy-MM-dd')
          console.log(`today ${today}`)
          // dbCondition = ' date_format(Date,"%Y-%m-%d") = "' + today + '"' // todo
          return dbCondition
        }
        let isFirstCond = true
        if (enableQueryKey) {
          dbCondition += searchParams.value.field + ' like "%' + searchParams.value.key + '%"'
          isFirstCond = false
        }
        if (enableFilterByFatal) {
          dbCondition += (isFirstCond ? ' ' : ' AND ') + ' FatalMark IS NOT NULL AND FatalMark <> ""'
          isFirstCond = false
        }
        if (enbaleFilterByDate) {
          dbCondition += (isFirstCond ? ' ' : ' AND ') + ' date_format(Date,"%Y-%m-%d") = "' + dateFilter.value + '"'
          isFirstCond = false
        }
        // console.log(`dbCondition = ${dbCondition}`)
        return dbCondition
      }

      const listDb = () => {
        loading.value = true
        updateStorePagination(currentPage.value, pageSize.value)
        const dbCondition = prepareFilterCondition()
        let promise = WorkflowDbOp.query(currentPage.value, pageSize.value, dbCondition, 'ORDER BY Date DESC')
        promise
          .then((results) => {
            workflow.value = results
            loading.value = false
          })
          .catch((err) => {
            workflow.value = []
            loading.value = false
            console.log(err)
            ElMessageBox({
              message: '数据库连接失败',
              type: 'error'
            })
          })
      }
      const getTotalSize = () => {
        const dbCondition = prepareFilterCondition()
        const countPromise = WorkflowDbOp.count(dbCondition)
        countPromise
          .then((count) => {
            totalSize.value = count
          })
          .catch((err) => {
            console.log(err.message)
            totalSize.value = 0
          })
      }

      const updateStorePagination = (curPage: number, pageSize: number) => {
        let pagination = {
          pageSize: pageSize,
          currentPage: curPage
        } as Pagination
        store.commit('updateMainPagePagination', pagination)
        console.log(`updateStorePagination, pagination = ${pagination}`)
      }

      const handleSizeChange = (size: number) => {
        console.log('size change ' + size)
        pageSize.value = size
        listDb()
      }
      const handleCurrentChange = (current: number) => {
        console.log('handleCurrentChange ' + current)
        currentPage.value = current
        listDb()
      }
      const startImport = () => {
        dialogVisible.value = true
      }
      const importWorkflow = async () => {
        console.log('importWorkflow')
        dialogVisible.value = false
        let file = await openDialog()
        console.log(`select file is ${file}`)
        const xlsx = require('node-xlsx')
        // 解析得到文档中的所有 sheet
        const sheets = xlsx.parse(file)
        console.log(`sheet count ${sheets.length}`)
        console.log(sheets)

        let sheet = null
        for (let i = 0; i < sheets.length; i++) {
          if (sheets[i].name === 'SL') {
            sheet = sheets[i]
            break
          }
        }

        if (sheet == null) {
          ElMessage.error('导入失败，请重试！')
          return
        }

        console.log(sheet.name)
        let workflow = new Workflow()
        workflow.ID = ''
        workflow.parseSheet(sheet, workflowType.value)
        try {
          const user = store.getters.loginUser as UserInfo
          logger.info(`login user is ${JSON.stringify(user)}`)
          workflow.Operator = user.alias
        } catch (e) {
          logger.error('fail to get user' + e)
        }

        // workflow.toString()
        store.commit('updateWorkflow', workflow)
        store.commit('updateIsImport', true)
        await router.push('/workflow')
      }
      const openDialog = async () => {
        const result = await dialog.showOpenDialog({
          // properties: ['openFile']
          title: '文件选择', // 对话框的标题
          defaultPath: '', // 默认的文件名字
          filters: [
            {
              name: 'Excel',
              extensions: ['xls', 'xlsx'] // 只允许 jpg 和 png 格式的文件
            }
          ],
          buttonLabel: '选择' // 自定义按钮文本显示内容
        })
        console.log(result)

        if (result.filePaths.length === 1) {
          return result.filePaths[0]
        }
        return null
      }
      const handleGotoEdit = (item: WorkflowDef) => {
        console.log('handleClick', item)
        store.commit('updateWorkflow', item)
        store.commit('updateIsImport', false)
        router.push('/workflow')
      }
      const handleDelete = (item: WorkflowDef) => {
        const user = store.getters.loginUser as UserInfo
        if (!user.role || user.role !== 'manager') {
          ElMessage.warning('你不是管理员！')
          return
        }
        console.log(item)
        ElMessageBox({
          title: '提示',
          message: h('span', { class: 'm-font-default' }, '此操作将永久删除该条记录, 是否继续?'),
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          dangerouslyUseHTMLString: true,
          type: 'warning'
        })
          .then(() => {
            let removePromise = WorkflowDbOp.remove(item.ID)
            removePromise
              .then(() => {
                ElMessage.success({ message: '删除成功！' })
                getTotalSize()
                listDb()
              })
              .catch((err) => logger.error(`fail to remove, ${err}`))
          })
          .catch(() => {
            ElMessage.info('已取消删除')
          })
      }
      const handleGotoData = (item: WorkflowDef) => {
        store.commit('updateWorkflowForRecords', item)
        router.push('/related-records')
      }
      const handleDeleteSelect = () => {
        const user = store.getters.loginUser as UserInfo
        if (!user.role || user.role !== 'manager') {
          ElMessage.warning('你不是管理员！')
          return
        }
        console.log('handle delete select')
        ElMessageBox({
          title: '提示',
          message: h(
            'span',
            { class: 'm-font-default' },
            `此操作将永久删除已选的${selectItems.length}条记录, 是否继续?`
          ),
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          dangerouslyUseHTMLString: true,
          type: 'warning'
        })
          .then(() => {
            let promises = []
            selectItems.forEach((item: WorkflowDef) => {
              let p = WorkflowDbOp.remove(item.ID)
              promises.push(p)
            })

            Promise.all(promises).then(() => {
              ElMessage.success('删除成功！')
              getTotalSize()
              listDb()
            })
          })
          .catch(() => {
            ElMessage.info('已取消删除')
          })
        //   let promise = VoltageRatioDbOp.update({}, true)
        //   promise.then(results => console.log('done')).then(err => console.log(err))
      }

      const handlePreview = (workflow: WorkflowDef) => {
        console.log('handlePreview: ' + workflow.ID)
        previewCheckDialogRef.value.showDialog(workflow)
      }

      const handleShowFatalMark = (workflow: WorkflowDef) => {
        fatalMarkDialog.value.showDialog(workflow)
      }

      const handleUpdateFatalMark = (fatalInfo: string, workflow: WorkflowDef) => {
        logger.info(`handleUpdateFatalMark, ${fatalInfo} for ${workflow.ID}`)
        workflow.FatalMark = fatalInfo
        workflowDbOp
          .update(workflow, false)
          .then(() => {
            listDb()
          })
          .catch(() => ElMessage.error('更新失败'))
      }

      const onSearch = () => {
        console.log(searchParams.value)
        if (searchParams.value.field === '' || searchParams.value.key === '') {
          enableQueryKey = false
        } else {
          let filterKey = {
            type: searchParams.value.field,
            value: searchParams.value.key
          } as FilterKey
          store.commit('updateMainPageFilterKey', filterKey)
          enableQueryKey = true
        }
        getTotalSize()
        listDb()
      }

      const handleSelectionChange = (val: WorkflowDef[]) => {
        // console.log(JSON.stringify(val))
        selectItems = val
      }

      /**
       * 选择输出文件路径
       */
      const saveDialog = async () => {
        const result = await dialog.showSaveDialog({
          // properties: ['openFile']
          title: '选择输出路径', // 对话框的标题
          defaultPath: '异常记录', // 默认的文件名字
          filters: [
            {
              name: 'Excel',
              extensions: ['xlsx']
            }
          ],
          buttonLabel: '选择' // 自定义按钮文本显示内容
        })
        console.log(result)

        if (result.canceled) {
          return null
        }
        return result.filePath
      }

      /**
       *  工作令打印相关
       * */

      const printing = ref(false)

      const handleClick = (row: WorkflowDef) => {
        // clickSelectWorkflow = row
        console.log(`handleClick, ID = ${row.ID}`)
      }

      const handleDoubleClick = (row: WorkflowDef, column: any, cell: HTMLModElement, event: any) => {
        console.log('handleDoubleClick', column)
        console.log('handleDoubleClick', cell.innerText)
        console.log('handleDoubleClick', event)
        handleGotoData(row)
      }

      const handlePrintTicked = () => {
        if (selectItems.length === 0 || selectItems.length > 1) {
          ElMessage.warning('请勾选一条记录打印')
          return
        }
        handlePrint(selectItems[0])
      }

      const handlePrint = (workflow: WorkflowDef) => {
        printing.value = true
        printWorkflow(workflow, (success) => {
          console.log(success)
          printing.value = false
        })
      }

      const handleCopyTicked = () => {
        if (selectItems.length === 0 || selectItems.length > 1) {
          ElMessage.warning('请勾选一条记录复制')
          return
        }
        handleCopy(selectItems[0])
      }

      const handleCopy = (workflow: WorkflowDef) => {
        store.commit('updateWorkflow', workflow)
        store.commit('updateIsImport', true)
        router.push('/workflow')
      }

      const handleExportFatals = async () => {
        if (selectItems.length == 0) {
          ElMessage.warning('选择要导出的工作令')
          return
        }
        const path = await saveDialog()
        if (path == null || path == '') {
          return
        }
        exportFatalRecords(selectItems, path, (success: boolean) => {
          if (success) ElMessage.success('导出成功！')
          else ElMessage.error('导出失败，请重试！')
        })
      }

      const handleFilterFatal = (checked: boolean) => {
        // ElMessage.success(checked ? 'ticked' : 'unticked')
        enableFilterByFatal = checked
        getTotalSize()
        listDb()
      }

      const handleDateChange = (date: string) => {
        console.log(`handleDateChange, ${date}, ${dateFilter.value}`)
        enbaleFilterByDate = date != null
        getTotalSize()
        listDb()
      }

      const tableHeight = ref(800)
      let isLogin = false

      const loginCheck = () => {
        const loginUser = store.getters.loginUser
        console.log(`loginUser = ${JSON.stringify(loginUser)}`)
        if (loginUser == null || !loginUser.name) {
          router.push('/login')
          return false
        } else {
          console.log(`login as ${loginUser.name}`)
          return true
        }
      }

      onBeforeUpdate(() => {
        computeTableHeight()
      })

      onBeforeMount(() => {
        isLogin = loginCheck()
        if (!isLogin) {
          return
        }
        const pagination = store.getters.mainPagePagination
        pageSize.value = pagination.pageSize
        currentPage.value = pagination.currentPage
        console.log(`onBeforeMount, pageSize = ${pageSize.value}, currentPage = ${currentPage.value}`)

        const filterKey = store.getters.mainPageFilterKey
        searchParams.value.key = filterKey.value
        searchParams.value.field = filterKey.type
        console.log('searchParams', searchParams.value)
      })

      onMounted(() => {
        if (!isLogin) {
          return
        }
        getTotalSize()

        computeTableHeight()
        listDb()
        window.addEventListener('resize', () => {
          computeTableHeight()
        })

        isManager.value = store.getters.loginUser.role === 'manager'
      })

      const computeTableHeight = () => {
        if (tableContainer.value == null) return
        tableHeight.value = tableContainer.value.clientHeight > 20 ? tableContainer.value.clientHeight - 10 : 200
        console.log('tableHeight = ', tableHeight.value)
      }

      const doTest = () => {
        // doUserBeanDBTest()
        // mdbTest()
        initConfig()
        console.log(configuration)
        writeConfig()
      }

      // const pagination: Pagination = computed({
      //   get() {
      //     console.log('pagination get, ${store.getters.mainPagePagination}')
      //     return store.getters.mainPagePagination
      //   },
      //   set(val: Pagination) {
      //     store.commit('updatePagination', val.currentPage, val.pageSize)
      //     console.log('pagination get, ${store.getters.mainPagePagination}')
      //   }
      // })
      const handleLogout = () => {
        store.commit('updateLoginUser', {} as UserInfo)
        router.push('/login')
      }

      return {
        name,
        workflow,
        // pagination,
        pageSizes,
        pageSize,
        totalSize,
        currentPage,
        loading,
        searchParams,
        tableHeight,
        dialogVisible,
        workflowTypes,
        workflowType,
        printing,
        isManager,
        previewCheckDialogRef,
        fatalMarkDialog,
        dateFilter,

        handleCurrentChange,
        handleDoubleClick,
        handleClick,
        handleSizeChange,
        handleSelectionChange,
        handleDeleteSelect,
        handlePreview,
        handleShowFatalMark,
        handleUpdateFatalMark,
        importWorkflow,
        startImport,
        handleDelete,
        handleGotoEdit,
        handleGotoData,
        handleLogout,
        handlePrint,
        handlePrintTicked,
        handleCopy,
        handleCopyTicked,
        handleExportFatals,
        handleFilterFatal,
        handleDateChange,
        goBack,
        onSearch,
        doTest,

        tableContainer,
        multipleTable,
        mainView,
        dataContainer,
        router
      }
    }
  })
</script>

<style lang="scss" scoped>
  .table-expand {
    font-size: 0;
    label {
      width: 90px;
      color: #99a9bf;
    }
    .el-form-item {
      margin-right: 0;
      margin-bottom: 0;
      width: 33.3%;
    }
  }

  .search-from {
    /*width: 700px;*/
    display: flex;
    justify-content: center;
    float: right;
    align-items: end;
  }

  .el-select .el-input {
    width: 130px;
  }

  .input-with-select .el-input-group__prepend {
    background-color: #fff;
  }
</style>
