<template>
  <div class="ml-container">
    <div class="ml-header drag-item">
      <div class="menu-item">
        <el-button type="text" icon="el-icon-minus" @click="handleMin" />
        <el-button type="text" icon="el-icon-plus" @click="handleMax" />
        <el-button type="text" icon="el-icon-close" @click="handleClose" />
      </div>
    </div>
    <div class="ml-main">
      <main-panel></main-panel>
    </div>
    <div class="ml-footer" />
  </div>
</template>

<script lang="ts">
  import { defineComponent } from 'vue'
  import MainPanel from './components/MainPanel.vue'

  const { ipcRenderer } = require('electron')
  export default defineComponent({
    name: 'ElectronVue',
    components: { MainPanel },
    setup() {
      const handleClose = () => {
        ipcRenderer.send('m-event', 'close')
      }
      const handleMin = () => {
        ipcRenderer.send('m-event', 'min')
      }
      const handleMax = () => {
        ipcRenderer.send('m-event', 'max')
      }
      return {
        handleClose,
        handleMin,
        handleMax
      }
    }
  })
</script>

<style lang="scss" scoped>
  /* CSS */
  /**{*/
  /*  font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, SimSun, sans-serif;*/
  /*  font-weight: 400;*/
  /*}*/
  * {
    box-sizing: border-box;
    padding: 0;
    margin: 0;
  }

  .ml-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;

    .ml-header {
      background-color: #2c3e50;
      padding: 4px 30px;
      flex-basis: 30px;
      flex-grow: 0;
      flex-shrink: 0;
    }

    .ml-main {
      flex-grow: 1;
      flex-shrink: 1;
      overflow: hidden;
    }

    .ml-footer {
      background-color: #2c3e50;
      flex-basis: 20px;
      flex-grow: 0;
      flex-shrink: 0;
    }
  }

  .el-aside {
    background-color: #99a9bf;
  }

  .drag-item {
    -webkit-app-region: drag;
    -webkit-user-select: none;
  }

  .menu-item {
    -webkit-app-region: no-drag;
    height: 100%;
    float: right;
  }
</style>
