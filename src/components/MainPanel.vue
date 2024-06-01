<template>
  <div class="ml-main-panel-container">
    <div class="ml-main-panel-aside"></div>
    <div class="ml-main-panel-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </div>
  </div>
</template>

<script lang="ts">
  import { defineComponent, onBeforeMount } from 'vue'
  import { useStore } from 'vuex'
  import { useRouter } from 'vue-router'

  export default defineComponent({
    name: 'MainPanel',
    setup() {
      const store = useStore()
      const router = useRouter()
      onBeforeMount(() => {
        const loginUser = store.getters.loginUser
        if (!loginUser || loginUser.name === '') {
          router.push('/login')
        } else {
          router.push('./')
        }
      })
    }
  })
</script>

<style lang="scss" scoped>
  .ml-main-panel-container {
    display: flex;
    flex-direction: row;
    height: 100%;
    width: 100%;

    .ml-main-panel-aside {
      background-color: #99a9bf;
      flex-shrink: 0;
      flex-grow: 0;
      flex-basis: 10px;
    }

    .ml-main-panel-main {
      flex: 1;
      overflow: hidden;
    }
  }
</style>
