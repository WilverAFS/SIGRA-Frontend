<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppFooter from '@/components/layout/AppFooter.vue';

const route = useRoute();
const sidebarOpen = ref(false);

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false;
  }
);
</script>

<template>
  <div class="app-layout">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="content">
      <AppHeader
        :sidebar-open="sidebarOpen"
        @toggle-sidebar="sidebarOpen = !sidebarOpen"
      />

      <main>
        <slot />
      </main>

      <AppFooter />
    </div>
  </div>
</template>

<style>
#app {
  width: 100%;
  max-width: none;
  margin: 0;
  text-align: left;
  border-inline: none;
}
</style>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  background-color: var(--color-background);
  color: var(--color-text);
}

.content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 100vh;
}

main {
  flex: 1;
  width: 100%;
}
</style>
