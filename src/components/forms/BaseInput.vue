<script setup lang="ts">
import { computed, ref } from 'vue';

const model = defineModel<string>({
  default: '',
});

interface Props {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<Props>(),
  {
    type: 'text',
    placeholder: '',
    required: false,
    error: null,
    disabled: false,
  }
);

const mostrarPassword = ref(false);

const esPassword = computed(() => props.type === 'password');

const tipoInput = computed(() => {
  if (!esPassword.value) return props.type;

  return mostrarPassword.value ? 'text' : 'password';
});

function alternarVisibilidad(): void {
  mostrarPassword.value = !mostrarPassword.value;
}
</script>

<template>
  <div class="form-group">
    <label
      :for="id"
      class="form-label"
    >
      {{ label }}

      <span v-if="required">
        *
      </span>
    </label>

    <div class="input-wrapper">
      <input
        :id="id"
        v-model="model"
        :type="tipoInput"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        :aria-invalid="Boolean(error)"
        :aria-describedby="
          error
            ? `${id}-error`
            : undefined
        "
        class="form-input"
        :class="{
          'form-input-error': error,
          'form-input-con-toggle': esPassword,
        }"
      >

      <button
        v-if="esPassword"
        type="button"
        class="toggle-password"
        :aria-label="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :aria-pressed="mostrarPassword"
        :title="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        data-test="toggle-password"
        @click="alternarVisibilidad"
      >
        <svg
          v-if="!mostrarPassword"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>

        <svg
          v-else
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.59 9.59 0 0 0 5.39-1.61" />
          <path d="m2 2 20 20" />
        </svg>
      </button>
    </div>

    <p
      v-if="error"
      :id="`${id}-error`"
      class="form-error"
    >
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.form-group {
  display: flex;
  flex-direction: column;
  gap: .35rem;
}

.form-label {
  font-weight: 600;
  color: var(--color-text);
}

.input-wrapper {
  position: relative;
  display: flex;
}

.form-input {
  width: 100%;
  padding: .75rem;
  border: 1px solid var(--color-border);
  border-radius: .375rem;
  background: var(--color-input-background);
  color: var(--color-text);
}

.form-input-con-toggle {
  padding-right: 2.75rem;
}

.form-input:focus {
  outline: none;
  border-color: var(--color-focus);
}

.form-input-error {
  border-color: var(--color-danger);
}

.toggle-password {
  position: absolute;
  right: .5rem;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: none;
  border-radius: .375rem;
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}

.toggle-password:hover {
  color: var(--color-text);
}

.toggle-password:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.toggle-password svg {
  width: 1.25rem;
  height: 1.25rem;
}

.form-error {
  margin: 0;
  color: var(--color-danger);
  font-size: .875rem;
}
</style>
