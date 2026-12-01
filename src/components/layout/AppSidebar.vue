<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { guestNavigation, navigationByRole } from '@/config/navigation';

const props = withDefaults(
  defineProps<{
    open?: boolean;
  }>(),
  { open: false }
);

const emit = defineEmits<{
  close: [];
}>();

const router = useRouter();
const authStore = useAuthStore();

const menuItems = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) {
    return guestNavigation;
  }

  const items = navigationByRole[authStore.user.role] ?? [];

  return [
    ...items.filter((item) => item.enabled !== false),
    { label: 'Mi perfil', route: '/perfil' },
    { label: 'Cambiar contraseña', route: '/cambiar-password' },
  ];
});

function cerrar(): void {
  emit('close');
}

async function logout(): Promise<void> {
  await authStore.logout();
  cerrar();
  await router.push('/login');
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
    :class="{ 'sidebar-abierto': open }"
    aria-label="Navegación principal"
  >
    <RouterLink to="/" class="brand" @click="cerrar">
      <img src="/sigra-icono.png" alt="Logo de SIGRA" class="brand-logo">

      <div class="brand-content">
        <span class="brand-title">SIGRA</span>

        <span class="brand-subtitle">
          Sistema de Gestión de Recursos Académicos
        </span>
      </div>
    </RouterLink>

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

    <button
      v-if="authStore.isAuthenticated"
      type="button"
      class="logout-button"
      @click="logout"
    >
      Cerrar sesión
    </button>
  </aside>
</template>

<style scoped>
.sidebar-backdrop {
  display: none;
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 248px;
  flex-shrink: 0;
  min-height: 100vh;
  background-color: var(--color-primary-text);
  color: white;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1rem;
  border-bottom: 1px solid rgb(255 255 255 / 15%);
  text-decoration: none;
  color: inherit;
}

.brand-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-title {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.1;
}

.brand-subtitle {
  font-size: 0.72rem;
  line-height: 1.3;
  opacity: 0.85;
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
  color: white;
  text-decoration: none;
}

.nav-link:hover {
  background-color: rgb(255 255 255 / 8%);
}

.nav-link:focus-visible,
.logout-button:focus-visible,
.brand:focus-visible {
  outline: 3px solid white;
  outline-offset: 2px;
}

.nav-link.router-link-active {
  font-weight: 700;
  background-color: rgb(255 255 255 / 14%);
}

.logout-button {
  margin: 1rem 0.75rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid rgb(255 255 255 / 40%);
  border-radius: var(--radius-md);
  background: transparent;
  color: white;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.logout-button:hover {
  background-color: rgb(255 255 255 / 8%);
}

@media (max-width: 1023px) {
  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 40;
    background-color: rgb(0 0 0 / 50%);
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
