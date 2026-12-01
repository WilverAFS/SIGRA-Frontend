<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import BaseInput from '@/components/forms/BaseInput.vue';
import { requerido, longitudMaxima } from '@/utils/validaciones';
import { obtenerErroresPorCampo } from '@/utils/errores-api';
import type { Periodo, PeriodoPayload } from '@/types/periodos';

type Validador = (valor: string) => string | null;
type Campo = 'code' | 'name' | 'startDate' | 'endDate';

const props = defineProps<{
  periodo?: Periodo | null;
  guardando?: boolean;
  errorApi?: unknown;
  mensajeError?: string | null;
}>();

const emit = defineEmits<{
  guardar: [payload: PeriodoPayload];
  cancelar: [];
}>();

const campos: Campo[] = ['code', 'name', 'startDate', 'endDate'];

const valores = reactive({
  code: '',
  name: '',
  startDate: '',
  endDate: '',
});

const errores = reactive<Record<Campo, string | null>>({
  code: null,
  name: null,
  startDate: null,
  endDate: null,
});

const reglas: Record<Campo, Validador[]> = {
  code: [requerido, (v) => longitudMaxima(v, 20)],
  name: [requerido, (v) => longitudMaxima(v, 100)],
  startDate: [requerido],
  endDate: [requerido],
};

watch(
  () => props.periodo,
  (periodo) => {
    valores.code = periodo?.code ?? '';
    valores.name = periodo?.name ?? '';
    valores.startDate = periodo?.startDate ?? '';
    valores.endDate = periodo?.endDate ?? '';

    for (const campo of campos) {
      errores[campo] = null;
    }
  },
  { immediate: true }
);

function validar(valor: string, validadores: Validador[]): string | null {
  for (const validador of validadores) {
    const error = validador(valor);
    if (error) return error;
  }
  return null;
}

function validarTodo(): boolean {
  let valido = true;

  for (const campo of campos) {
    const error = validar(valores[campo], reglas[campo]);
    errores[campo] = error;
    if (error) valido = false;
  }

  // Las fechas AAAA-MM-DD se pueden comparar como texto
  if (
    !errores.startDate
    && !errores.endDate
    && valores.endDate <= valores.startDate
  ) {
    errores.endDate = 'La fecha de fin debe ser posterior a la de inicio.';
    valido = false;
  }

  return valido;
}

const erroresApi = computed(() =>
  props.errorApi ? obtenerErroresPorCampo(props.errorApi) : {}
);

function errorDe(campo: Campo): string | null {
  return errores[campo] ?? erroresApi.value[campo] ?? null;
}

function enviar() {
  if (!validarTodo()) return;

  emit('guardar', {
    code: valores.code.trim(),
    name: valores.name.trim(),
    startDate: valores.startDate,
    endDate: valores.endDate,
  });
}
</script>

<template>
  <form
    class="formulario"
    novalidate
    @submit.prevent="enviar"
  >
    <h2 class="formulario-titulo">
      {{ periodo ? 'Editar periodo' : 'Nuevo periodo' }}
    </h2>

    <p
      v-if="mensajeError"
      class="formulario-error-general"
    >
      {{ mensajeError }}
    </p>

    <BaseInput
      id="periodo-code"
      v-model="valores.code"
      label="Clave"
      placeholder="2026-2"
      required
      :error="errorDe('code')"
    />

    <BaseInput
      id="periodo-name"
      v-model="valores.name"
      label="Nombre"
      placeholder="Agosto - Diciembre 2026"
      required
      :error="errorDe('name')"
    />

    <BaseInput
      id="periodo-startDate"
      v-model="valores.startDate"
      label="Fecha de inicio"
      type="date"
      required
      :error="errorDe('startDate')"
    />

    <BaseInput
      id="periodo-endDate"
      v-model="valores.endDate"
      label="Fecha de fin"
      type="date"
      required
      :error="errorDe('endDate')"
    />

    <p class="formulario-nota">
      El periodo vigente no se cambia aquí: usa el botón «Definir como vigente» de la lista.
    </p>

    <div class="formulario-acciones">
      <button
        type="button"
        class="boton boton-secundario"
        :disabled="guardando"
        @click="emit('cancelar')"
      >
        Cancelar
      </button>

      <button
        type="submit"
        class="boton boton-primario"
        :disabled="guardando"
      >
        {{ guardando ? 'Guardando...' : 'Guardar' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.formulario {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.formulario-titulo {
  margin: 0;
  font-size: 1.25rem;
}

.formulario-error-general {
  margin: 0;
  padding: .75rem;
  border-radius: var(--radius-sm);
  background: var(--color-danger-background);
  color: var(--color-danger);
}

.formulario-nota {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: .875rem;
}

.formulario-acciones {
  display: flex;
  justify-content: flex-end;
  gap: .75rem;
}

.boton {
  padding: .6rem 1.1rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.boton:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.boton-primario {
  background: var(--color-primary);
  color: #fff;
}

.boton-primario:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.boton-secundario {
  border-color: var(--color-border);
  background: var(--color-surface);
}
</style>