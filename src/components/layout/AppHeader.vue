<script setup lang="ts">

withDefaults(
  defineProps<{
    sidebarOpen?: boolean;
  }>(),
  { sidebarOpen: false }
);

const emit = defineEmits<{
  'toggle-sidebar': [];
}>();

function alternarSidebar(): void {
  emit('toggle-sidebar');
}
</script>

<template>
  <header class="mobile-header">
    <button
      type="button"
      class="hamburger"
      :aria-label="sidebarOpen ? 'Cerrar menú' : 'Abrir menú'"
      :aria-expanded="sidebarOpen"
      aria-controls="sidebar"
      @click="alternarSidebar"
    >
      <svg
        v-if="!sidebarOpen"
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

      <span class="brand-title">SIGRA</span>
    </RouterLink>
  </header>
</template>

<style scoped>
.mobile-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: var(--color-primary-text);
  color: white;
}

.hamburger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: white;
  cursor: pointer;
}

.hamburger:hover {
  background-color: rgb(255 255 255 / 10%);
}

.hamburger:focus-visible,
.brand:focus-visible {
  outline: 3px solid white;
  outline-offset: 2px;
}

.hamburger svg {
  width: 1.5rem;
  height: 1.5rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: inherit;
}

.brand-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-title {
  font-size: 1.15rem;
  font-weight: 700;
}

@media (min-width: 1024px) {
  .mobile-header {
    display: none;
  }
}
</style>
