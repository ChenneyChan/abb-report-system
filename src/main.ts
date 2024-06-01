import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'

import router from './router'
import store from './store'
import './router/guard'
import { errorHandler } from './utils/error'
import './assets/styles/global.css'
import './style/style.scss'
import { initConfig } from '@renderer/utils/config'


initConfig()

const app = createApp(App)
errorHandler(app)
app.use(ElementPlus).use(store).use(router).mount('#app').$nextTick(() => {
  // Use contextBridge
  window.ipcRenderer.on('main-process-message', (_event, message) => {
    console.log(message)
  })
})
