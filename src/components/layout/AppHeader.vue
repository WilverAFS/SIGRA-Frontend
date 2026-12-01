<script setup lang="ts">
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

withDefaults(
  defineProps<{
    sidebarAbierto?: boolean;
  }>(),
  { sidebarAbierto: true }
);

const emit = defineEmits<{
  'toggle-sidebar': [];
}>();

const router = useRouter();
const authStore = useAuthStore();

function alternarSidebar(): void {
  emit('toggle-sidebar');
}

async function logout(): Promise<void> {
  await authStore.logout();
  await router.push('/login');
}
</script>

<template>
  <header class="header">
    <div class="header-izquierda">
      <button
        type="button"
        class="boton-menu"
        :aria-label="sidebarAbierto ? 'Ocultar menú' : 'Mostrar menú'"
        :aria-expanded="sidebarAbierto"
        aria-controls="sidebar"
        @click="alternarSidebar"
      >
        <svg
          v-if="!sidebarAbierto"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>

        <svg
          v-else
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

      <RouterLink to="/" class="brand">
        <img src="/sigra-icono.png" alt="Logo de SIGRA" class="brand-logo">

        <span class="brand-content">
          <span class="brand-title">SIGRA</span>

          <span class="brand-subtitle">
            Sistema de Gestión de Recursos Académicos
          </span>
        </span>
      </RouterLink>
    </div>

    <div v-if="authStore.isAuthenticated && authStore.user" class="header-derecha">
      <RouterLink to="/perfil" class="usuario-chip">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>

        <span class="usuario-nombre">{{ authStore.fullName }}</span>
      </RouterLink>

      <button
        type="button"
        class="boton-salir"
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        @click="logout"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-shrink: 0;
  padding: 0.6rem 1rem;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
}

.header-izquierda {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.boton-menu {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

.boton-menu:hover {
  background-color: var(--color-surface-muted);
}

.boton-menu:focus-visible,
.boton-salir:focus-visible,
.usuario-chip:focus-visible,
.brand:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.boton-menu svg {
  width: 1.5rem;
  height: 1.5rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  text-decoration: none;
  color: inherit;
}

.brand-logo {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-title {
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.1;
}

.brand-subtitle {
  font-size: 0.75rem;
  line-height: 1.3;
  color: var(--color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-derecha {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.usuario-chip {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.6rem;
  border-radius: var(--radius-md);
  color: var(--color-text);
  text-decoration: none;
  font-weight: 600;
}

.usuario-chip:hover {
  background-color: var(--color-surface-muted);
}

.usuario-chip svg {
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
}

.usuario-nombre {
  max-width: 12rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.boton-salir {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

.boton-salir:hover {
  background-color: var(--color-surface-muted);
}

.boton-salir svg {
  width: 1.4rem;
  height: 1.4rem;
}

@media (max-width: 640px) {
  .brand-subtitle {
    display: none;
  }

  .usuario-nombre {
    display: none;
  }
}
</style>
