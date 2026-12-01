<script setup lang="ts">
defineProps<{
  message?: string
}>()
</script>

<template>
  <div class="error-state" role="alert">
    {{ message ?? 'Ocurrió un error.' }}
  </div>
</template>

<style scoped>
.error-state {
  padding: 1rem;
  border: 1px solid var(--color-danger);
  border-radius: 0.5rem;
  color: var(--color-danger-text);
  background: var(--color-danger-background);
}
</style>
