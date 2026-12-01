<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { guestNavigation, navigationByRole } from '@/config/navigation';

const props = withDefaults(
  defineProps<{
    open?: boolean;
    colapsado?: boolean;
  }>(),
  { open: false, colapsado: false }
);

const emit = defineEmits<{
  close: [];
}>();

const authStore = useAuthStore();

const menuItems = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) {
    return guestNavigation;
  }

  const items = navigationByRole[authStore.user.role] ?? [];

  return items.filter((item) => item.enabled !== false);
});

function cerrar(): void {
  emit('close');
}

function alPulsarEscape(evento: KeyboardEvent): void {
  if (evento.key === 'Escape' && props.open) {
    cerrar();
  }
}

onMounted(() => {
  window.addEventListener('keydown', alPulsarEscape);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', alPulsarEscape);
});
</script>

<template>
  <div
    v-if="open"
    class="sidebar-backdrop"
    aria-hidden="true"
    @click="cerrar"
  />

  <aside
    id="sidebar"
    class="sidebar"
    :class="{ 'sidebar-abierto': open, 'sidebar-colapsado': colapsado }"
    aria-label="Navegación principal"
  >
    <div class="sidebar-cerrar">
      <span>Menú</span>

      <button
        type="button"
        class="boton-cerrar"
        aria-label="Cerrar menú"
        @click="cerrar"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </svg>
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Secciones">
      <RouterLink
        v-for="item in menuItems"
        :key="item.route"
        :to="item.route"
        class="nav-link"
        @click="cerrar"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar-backdrop {
  display: none;
}

.sidebar-cerrar {
  display: none;
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 248px;
  flex-shrink: 0;
  min-height: 0;
  overflow-y: auto;
  background-color: var(--color-surface);
  border-right: 1px solid var(--color-border);
  color: var(--color-text);
  transition: width 0.25s ease;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem 0.75rem;
  flex: 1;
}

.nav-link {
  display: block;
  padding: 0.65rem 0.75rem;
  border-radius: var(--radius-md);
  color: var(--color-text);
  text-decoration: none;
  white-space: nowrap;
}

.nav-link:hover {
  background-color: var(--color-surface-muted);
}

.nav-link:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.nav-link.router-link-active {
  font-weight: 700;
  background-color: var(--color-surface-muted);
  color: var(--color-primary-text);
}

@media (min-width: 1024px) {
  .sidebar-colapsado {
    width: 0;
    min-width: 0;
    overflow: hidden;
    border-right: none;
  }

  .sidebar-colapsado .sidebar-nav {
    padding-left: 0;
    padding-right: 0;
  }
}

@media (max-width: 1023px) {
  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgb(0 0 0 / 50%);
  }

  .sidebar-cerrar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 0.75rem 0.25rem 1rem;
    font-weight: 700;
  }

  .boton-cerrar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: none;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;
  }

  .boton-cerrar:hover {
    background-color: var(--color-surface-muted);
  }

  .boton-cerrar:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .boton-cerrar svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: 0 0 24px rgb(0 0 0 / 30%);
  }

  .sidebar-abierto {
    transform: translateX(0);
  }
}
</style>
