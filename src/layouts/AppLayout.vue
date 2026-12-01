<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppFooter from '@/components/layout/AppFooter.vue';

const CLAVE_COLAPSO = 'sigra:sidebar-colapsado';

const route = useRoute();
const sidebarAbiertoMovil = ref(false);
const sidebarColapsado = ref(false);

try {
  sidebarColapsado.value = window.localStorage.getItem(CLAVE_COLAPSO) === '1';
} catch {
  sidebarColapsado.value = false;
}

const esMovil = ref(
  typeof window !== 'undefined'
    && window.matchMedia('(max-width: 1023px)').matches
);

if (typeof window !== 'undefined') {
  const consulta = window.matchMedia('(max-width: 1023px)');
  const actualizar = (evento: MediaQueryListEvent): void => {
    esMovil.value = evento.matches;

    if (!evento.matches) {
      sidebarAbiertoMovil.value = false;
    }
  };

  if (typeof consulta.addEventListener === 'function') {
    consulta.addEventListener('change', actualizar);
  }
}

watch(sidebarColapsado, (valor) => {
  try {
    window.localStorage.setItem(CLAVE_COLAPSO, valor ? '1' : '0');
  } catch {
    // Sin almacenamiento disponible, el estado solo vive en la sesión.
  }
});

watch(
  () => route.fullPath,
  () => {
    sidebarAbiertoMovil.value = false;
  }
);

function alternarSidebar(): void {
  if (esMovil.value) {
    sidebarAbiertoMovil.value = !sidebarAbiertoMovil.value;
    return;
  }

  sidebarColapsado.value = !sidebarColapsado.value;
}
</script>

<template>
  <div class="app-layout">
    <AppHeader
      :sidebar-abierto="esMovil ? sidebarAbiertoMovil : !sidebarColapsado"
      @toggle-sidebar="alternarSidebar"
    />

    <div class="cuerpo">
      <AppSidebar
        :open="sidebarAbiertoMovil"
        :colapsado="!esMovil && sidebarColapsado"
        @close="sidebarAbiertoMovil = false"
      />

      <main>
        <slot />
      </main>
    </div>

    <AppFooter />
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
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: var(--color-background);
  color: var(--color-text);
}

.cuerpo {
  flex: 1;
  display: flex;
  min-height: 0;
}

main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}
</style>
