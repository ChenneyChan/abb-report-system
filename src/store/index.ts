import { createStore } from 'vuex'
import { Pagination, FilterKey, WorkflowDef } from '@renderer/types'
import { UserInfo } from '@renderer/utils/bean/userInfo'

export default createStore({
  /**
   * state记录全局状态，类似于组件中的date
   * mutations提供了操作这些状态的接口，所有对于状态的更改，只能通过mutations中的方法，这里的方法都不支持异步
   * actions提供了异步操作数据的方法，接受一个参数context
   * getters类似于组件中的computed属性
   */
  state: {
    count: 0,
    workflow: null as WorkflowDef | null,
    isImport: false,
    workflowForRecords: null as WorkflowDef | null,
    mainPagePagination: {
      currentPage: 1,
      pageSize: 10
    } as Pagination,
    mainPageFilterKey: {
      type: 'ID',
      value: ''
    } as FilterKey,
    loginUser: {} as UserInfo
  },
  mutations: {
    increaceCount: (state: { count: number }) => {
      state.count++
    },
    updateWorkflow(state: { workflow: WorkflowDef }, data: WorkflowDef) {
      state.workflow = data
    },
    updateIsImport(state: { isImport: boolean }, isImport: boolean) {
      state.isImport = isImport
    },
    updateWorkflowForRecords(state: { workflowForRecords: WorkflowDef }, data: WorkflowDef) {
      state.workflowForRecords = data
    },
    updateMainPagePagination(state: { mainPagePagination: { pageSize: number; currentPage: number } }, pagination: Pagination) {
      state.mainPagePagination.pageSize = pagination.pageSize
      state.mainPagePagination.currentPage = pagination.currentPage
      console.log(
        `updatePagination, ${JSON.stringify(state.mainPagePagination)} curPage = ${pagination.pageSize} pageSize = ${
          pagination.currentPage
        }`
      )
    },
    updateMainPageFilterKey(state: { mainPageFilterKey: { type: string; value: string } }, filterKey: FilterKey) {
      state.mainPageFilterKey.type = filterKey.type
      state.mainPageFilterKey.value = filterKey.value
    },
    updateLoginUser(state: { loginUser: { id: number; name: string; role: string; lastLoginTime: string; alias: string } }, user: UserInfo) {
      state.loginUser.id = user.id
      state.loginUser.name = user.name
      state.loginUser.role = user.role
      state.loginUser.lastLoginTime = user.lastLoginTime
      state.loginUser.alias = user.alias
    }
  },
  actions: {
    setWorkflow(ctx: any, workflow: WorkflowDef) {}
  },
  getters: {
    count(state: { count: number }): number {
      return state.count
    },
    workflow(state: { workflow: WorkflowDef }): WorkflowDef {
      return state.workflow
    },
    isImport(state: { isImport: boolean }): boolean {
      return state.isImport
    },
    workflowForRecords(state: { workflowForRecords: WorkflowDef }): WorkflowDef {
      return state.workflowForRecords
    },
    mainPagePagination(state: { mainPagePagination: Pagination }): Pagination {
      console.log(`mainPagePagination, ${JSON.stringify(state.mainPagePagination)}`)
      return state.mainPagePagination
    },
    mainPageFilterKey(state: { mainPageFilterKey: FilterKey }): FilterKey {
      return state.mainPageFilterKey
    },
    loginUser(state: { loginUser: UserInfo }): UserInfo {
      return state.loginUser
    }
  }
})
