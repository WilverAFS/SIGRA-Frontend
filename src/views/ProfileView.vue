<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

onMounted(async () => {
  await authStore.fetchMe();
});
</script>

<template>
  <section class="profile-page">
    <header class="page-header">
      <h1>Mi perfil</h1>
      <p>Consulta tu información institucional.</p>
    </header>

    <div v-if="authStore.loading" class="status-message">
      Cargando información del perfil...
    </div>

    <div v-else-if="authStore.error" class="error-message" role="alert">
      {{ authStore.error }}
      <button type="button" @click="authStore.fetchMe()">Reintentar</button>
    </div>

    <article v-else-if="authStore.user" class="profile-card">
      <div class="profile-avatar" aria-hidden="true">
        {{ authStore.user.firstName.charAt(0) }}{{ authStore.user.lastName.charAt(0) }}
      </div>

      <h2>{{ authStore.fullName }}</h2>
      <p class="profile-role">{{ authStore.user.role }}</p>

      <dl class="profile-data">
        <div>
          <dt>Identificador institucional</dt>
          <dd>{{ authStore.user.institutionalId }}</dd>
        </div>
        <div>
          <dt>Correo electrónico</dt>
          <dd>{{ authStore.user.email }}</dd>
        </div>
        <div>
          <dt>ID del instituto</dt>
          <dd>{{ authStore.user.instituteId }}</dd>
        </div>
        <div>
          <dt>ID de carrera</dt>
          <dd>{{ authStore.user.careerId ?? 'No especificada' }}</dd>
        </div>
        <div>
          <dt>Estado de cuenta</dt>
          <dd>{{ authStore.user.isActive ? 'Activa' : 'Inactiva' }}</dd>
        </div>
      </dl>

      <div class="profile-acciones">
        <RouterLink to="/cambiar-password" class="boton-secundario">
          Cambiar contraseña
        </RouterLink>
      </div>
    </article>
  </section>
</template>

<style scoped>
.profile-page { width: 100%; max-width: 900px; margin: 0 auto; padding: 2rem; }
.page-header h1 { margin-bottom: .4rem; color: var(--color-primary-text); }
.page-header p { color: var(--color-text-secondary); }
.profile-card { margin-top: 1.5rem; padding: 2rem; border-radius: .75rem; background: var(--color-surface); box-shadow: var(--shadow-md); }
.profile-avatar { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; background: var(--color-primary); color: white; font-size: 1.4rem; font-weight: 700; }
.profile-card h2 { margin-bottom: .25rem; }
.profile-role { color: var(--color-text-secondary); }
.profile-data { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
.profile-data div { padding: 1rem; border-radius: .5rem; background: var(--color-surface-muted); }
dt { color: var(--color-text-secondary); font-size: .875rem; }
dd { margin: .35rem 0 0; font-weight: 600; overflow-wrap: anywhere; }
.profile-acciones { margin-top: 1.5rem; display: flex; }
.boton-secundario {
  padding: .6rem 1.1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-primary-text);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.boton-secundario:hover { background: var(--color-surface-muted); }
.status-message, .error-message { margin-top: 1.5rem; padding: 1rem; border-radius: .5rem; background: var(--color-surface-muted); }
.error-message { color: var(--color-danger-text); }
.error-message button { display: block; margin-top: .75rem; }
@media (max-width: 600px) {
  .profile-page { padding: 1rem; }
  .profile-data { grid-template-columns: 1fr; }
}
</style>
