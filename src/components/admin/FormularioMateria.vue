<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import BaseInput from '@/components/forms/BaseInput.vue';
import BaseSelect from '@/components/forms/BaseSelect.vue';
import { requerido, soloNumeros, longitudMaxima } from '@/utils/validaciones';
import { obtenerErroresPorCampo } from '@/utils/errores-api';
import type { Materia, MateriaPayload } from '@/types/materias';
import type { SelectOption } from '@/types/ui';

type Campo =
  | 'careerId'
  | 'code'
  | 'name'
  | 'semester'
  | 'creditsTheory'
  | 'creditsPractice';

const props = defineProps<{
  materia?: Materia | null;
  carreras: SelectOption[];
  guardando?: boolean;
  errorApi?: unknown;
  mensajeError?: string | null;
}>();

const emit = defineEmits<{
  guardar: [payload: MateriaPayload];
  cancelar: [];
}>();

const campos: Campo[] = [
  'careerId',
  'code',
  'name',
  'semester',
  'creditsTheory',
  'creditsPractice',
];

const valores = reactive({
  careerId: '' as string | number,
  code: '',
  name: '',
  semester: '',
  creditsTheory: '2',
  creditsPractice: '3',
  syllabusSummary: '',
  isActive: true,
});

const errores = reactive<Record<Campo, string | null>>({
  careerId: null,
  code: null,
  name: null,
  semester: null,
  creditsTheory: null,
  creditsPractice: null,
});

function semestreEnRango(texto: string): string | null {
  const numero = Number(texto);
  return numero >= 1 && numero <= 12
    ? null
    : 'El semestre debe estar entre 1 y 12.';
}

function validarCampo(campo: Campo): string | null {
  const texto = String(valores[campo] ?? '');

  switch (campo) {
    case 'careerId':
      return requerido(texto);
    case 'code':
      return requerido(texto) ?? longitudMaxima(texto, 30);
    case 'name':
      return requerido(texto) ?? longitudMaxima(texto, 180);
    case 'semester':
      return requerido(texto) ?? soloNumeros(texto) ?? semestreEnRango(texto);
    case 'creditsTheory':
    case 'creditsPractice':
      // Enteros mayores o iguales a 0
      return requerido(texto) ?? soloNumeros(texto);
  }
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

watch(
  () => props.materia,
  (materia) => {
    valores.careerId = materia?.careerId ?? '';
    valores.code = materia?.code ?? '';
    valores.name = materia?.name ?? '';
    valores.semester = materia ? String(materia.semester) : '';
    valores.creditsTheory = String(materia?.creditsTheory ?? 2);
    valores.creditsPractice = String(materia?.creditsPractice ?? 3);
    valores.syllabusSummary = materia?.syllabusSummary ?? '';
    valores.isActive = materia?.isActive ?? true;

    for (const campo of campos) {
      errores[campo] = null;
    }
  },
  { immediate: true }
);

// Solo informativo: el total real lo calcula el backend
const totalCreditos = computed(() => {
  const teoria = Number(valores.creditsTheory);
  const practica = Number(valores.creditsPractice);

  return Number.isInteger(teoria) && Number.isInteger(practica)
    ? teoria + practica
    : '—';
});

const erroresApi = computed(() =>
  props.errorApi ? obtenerErroresPorCampo(props.errorApi) : {}
);

function errorDe(campo: Campo): string | null {
  return errores[campo] ?? erroresApi.value[campo] ?? null;
}

function enviar() {
  if (!validarTodo()) return;

  emit('guardar', {
    careerId: Number(valores.careerId),
    code: valores.code.trim(),
    name: valores.name.trim(),
    semester: Number(valores.semester),
    creditsTheory: Number(valores.creditsTheory),
    creditsPractice: Number(valores.creditsPractice),
    syllabusSummary: valores.syllabusSummary.trim() || null,
    isActive: valores.isActive,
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
      {{ materia ? 'Editar materia' : 'Nueva materia' }}
    </h2>

    <p
      v-if="mensajeError"
      class="formulario-error-general"
    >
      {{ mensajeError }}
    </p>

    <BaseSelect
      id="materia-careerId"
      v-model="valores.careerId"
      label="Carrera"
      required
      :options="carreras"
      :error="errorDe('careerId')"
    />

    <BaseInput
      id="materia-code"
      v-model="valores.code"
      label="Clave"
      placeholder="DSD-2303"
      required
      :error="errorDe('code')"
    />

    <BaseInput
      id="materia-name"
      v-model="valores.name"
      label="Nombre"
      required
      :error="errorDe('name')"
    />

    <BaseInput
      id="materia-semester"
      v-model="valores.semester"
      label="Semestre (1 a 12)"
      required
      :error="errorDe('semester')"
    />

    <BaseInput
      id="materia-creditsTheory"
      v-model="valores.creditsTheory"
      label="Créditos teóricos"
      required
      :error="errorDe('creditsTheory')"
    />

    <BaseInput
      id="materia-creditsPractice"
      v-model="valores.creditsPractice"
      label="Créditos prácticos"
      required
      :error="errorDe('creditsPractice')"
    />

    <p class="formulario-nota">
      Créditos totales: <strong>{{ totalCreditos }}</strong> (los calcula el sistema).
    </p>

    <div class="formulario-grupo">
      <label
        for="materia-syllabusSummary"
        class="formulario-etiqueta"
      >
        Resumen del temario (opcional)
      </label>

      <textarea
        id="materia-syllabusSummary"
        v-model="valores.syllabusSummary"
        class="formulario-texto"
        rows="4"
      />
    </div>

    <label class="formulario-activo">
      <input
        v-model="valores.isActive"
        type="checkbox"
      >
      Activa
    </label>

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

.formulario-grupo {
  display: flex;
  flex-direction: column;
  gap: .35rem;
}

.formulario-etiqueta {
  font-weight: 600;
}

.formulario-texto {
  padding: .75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font: inherit;
  resize: vertical;
}

.formulario-activo {
  display: flex;
  align-items: center;
  gap: .5rem;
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