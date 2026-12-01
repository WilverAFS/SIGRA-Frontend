<script setup lang="ts">
import { computed, reactive } from 'vue';
import BaseInput from '@/components/forms/BaseInput.vue';
import BaseSelect from '@/components/forms/BaseSelect.vue';
import { requerido, longitudMaxima } from '@/utils/validaciones';
import { obtenerErroresPorCampo } from '@/utils/errores-api';
import type { AsignacionPayload } from '@/types/asignaciones';
import type { SelectOption } from '@/types/ui';

type Campo = 'subjectId' | 'teacherId' | 'academicPeriodId' | 'groupCode';

const props = defineProps<{
  materias: SelectOption[];
  docentes: SelectOption[];
  periodos: SelectOption[];
  guardando?: boolean;
  errorApi?: unknown;
  mensajeError?: string | null;
}>();

const emit = defineEmits<{
  guardar: [payload: AsignacionPayload];
  cancelar: [];
}>();

const campos: Campo[] = ['subjectId', 'teacherId', 'academicPeriodId', 'groupCode'];

const valores = reactive({
  subjectId: '' as string | number,
  teacherId: '' as string | number,
  academicPeriodId: '' as string | number,
  groupCode: '',
});

const errores = reactive<Record<Campo, string | null>>({
  subjectId: null,
  teacherId: null,
  academicPeriodId: null,
  groupCode: null,
});

function validarCampo(campo: Campo): string | null {
  const texto = String(valores[campo] ?? '');

  if (campo === 'groupCode') {
    return requerido(texto) ?? longitudMaxima(texto, 20);
  }

  return requerido(texto);
}

function validarTodo(): boolean {
  let valido = true;

  for (const campo of campos) {
    const error = validarCampo(campo);
    errores[campo] = error;
    if (error) valido = false;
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
    subjectId: Number(valores.subjectId),
    teacherId: Number(valores.teacherId),
    academicPeriodId: Number(valores.academicPeriodId),
    groupCode: valores.groupCode.trim(),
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
      Nueva asignación
    </h2>

    <p
      v-if="mensajeError"
      class="formulario-error-general"
    >
      {{ mensajeError }}
    </p>

    <BaseSelect
      id="asignacion-subjectId"
      v-model="valores.subjectId"
      label="Materia"
      required
      :options="materias"
      :error="errorDe('subjectId')"
    />

    <BaseSelect
      id="asignacion-teacherId"
      v-model="valores.teacherId"
      label="Docente"
      required
      :options="docentes"
      :error="errorDe('teacherId')"
    />

    <p
      v-if="docentes.length === 0"
      class="formulario-nota"
    >
    </p>

    <BaseSelect
      id="asignacion-academicPeriodId"
      v-model="valores.academicPeriodId"
      label="Periodo"
      required
      :options="periodos"
      :error="errorDe('academicPeriodId')"
    />

    <BaseInput
      id="asignacion-groupCode"
      v-model="valores.groupCode"
      label="Grupo"
      placeholder="8SC"
      required
      :error="errorDe('groupCode')"
    />

    <p class="formulario-nota">
      Las asignaciones no se editan: si algo cambia, elimina la asignación y crea otra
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