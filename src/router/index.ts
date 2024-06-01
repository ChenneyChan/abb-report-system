import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

import Page404 from '@renderer/views/404.vue'
import Workflow from '@renderer/views/WorkflowDetail.vue'
import RelatedRecordPage from '@renderer/views/RelatedRecordPage.vue'
import LoginPage from '@renderer/views/LoginPage.vue'
import MainPage from '@renderer/views/MainPage.vue'
import SettingPage from '@renderer/views/SettingPage.vue'
// import { useStore } from 'vuex'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/:pathMatch(.*)*',
    component: Page404
  },
  {
    path: '/',
    name: 'Home',
    component: MainPage
  },
  {
    path: '/workflow',
    name: 'Workflow',
    component: Workflow
  },
  {
    path: '/related-records',
    name: 'RelatedRecordPage',
    component: RelatedRecordPage
  },
  {
    path: '/login',
    name: 'LoginPage',
    component: LoginPage
  },
  {
    path: '/setting',
    name: 'SettingPage',
    component: SettingPage
  }
  // {
  //   path: '*',
  //   redirect: '/'
  // }
]

const router = createRouter({
  history: createWebHashHistory(), // Importantly, createWebHashHistory() use for redirect multi window,
  routes: routes
})

router.beforeEach((to, from, next) => {
  // const user = localStorage.getItem('currentUser')
  // if (user === '') {
  //   console.error('user is null')
  // } else {
  //   console.log('user is ' + user)
  // }
  // const store = useStore()
  //   const loginUser = store.getters.loginUser
  //   if (loginUser != null && loginUser.name) {
  //     next()
  //   } else {
  //     console.log('not login')
  //   }
  // console.log(`beforeEach, ${store}`)
  next()
})

export default router
