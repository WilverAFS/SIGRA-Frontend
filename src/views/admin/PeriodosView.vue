<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { isAxiosError } from 'axios';
import DataTable from '@/components/ui/DataTable.vue';
import PaginationBar from '@/components/ui/PaginationBar.vue';
import ConfirmModal from '@/components/ui/ConfirmModal.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import FormularioPeriodo from '@/components/admin/FormularioPeriodo.vue';
import { periodosService } from '@/services/periodos.service';
import { obtenerCodigoError } from '@/utils/errores-api';
import type { Periodo, PeriodoPayload } from '@/types/periodos';
import type { TableColumn } from '@/types/ui';

const POR_PAGINA = 10;

const columnas: TableColumn[] = [
  { key: 'code', label: 'Clave' },
  { key: 'name', label: 'Nombre' },
  { key: 'startDate', label: 'Inicio' },
  { key: 'endDate', label: 'Fin' },
  { key: 'isCurrent', label: 'Vigente' },
];

// Lista
const periodos = ref<Periodo[]>([]);
const cargando = ref(false);
const errorCarga = ref<string | null>(null);
const pagina = ref(1);
const totalPaginas = ref(1);

// Periodo vigente (banner)
const periodoVigente = ref<Periodo | null>(null);

// Formulario
const mostrarFormulario = ref(false);
const periodoEditando = ref<Periodo | null>(null);
const guardando = ref(false);
const errorGuardado = ref<unknown>(null);
const mensajeErrorGuardado = ref<string | null>(null);

// Eliminar
const modalEliminarAbierto = ref(false);
const periodoAEliminar = ref<Periodo | null>(null);
const eliminando = ref(false);

// Definir vigente
const periodoAVigente = ref<Periodo | null>(null);
const modalVigenteAbierto = ref(false);
const definiendo = ref(false);

// Mensajes
const mensajeExito = ref<string | null>(null);
const mensajeError = ref<string | null>(null);

const mensajeEliminar = computed(() =>
  periodoAEliminar.value
    ? `¿Eliminar el periodo «${periodoAEliminar.value.name}»? Esta acción no se puede deshacer.`
    : ''
);

const mensajeVigente = computed(() =>
  periodoAVigente.value
    ? `¿Definir «${periodoAVigente.value.name}» como periodo vigente? El periodo vigente actual dejará de serlo.`
    : ''
);

function obtenerMensaje(err: unknown, porDefecto: string): string {
  if (isAxiosError(err)) {
    return err.response?.data?.message ?? porDefecto;
  }
  return porDefecto;
}

function limpiarMensajes() {
  mensajeExito.value = null;
  mensajeError.value = null;
}

// Las fechas llegan como AAAA-MM-DD: se parten en texto para evitar desfases de zona horaria
function formatearFecha(valor: unknown): string {
  const [anio, mes, dia] = String(valor).split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : '—';
}

async function cargarVigente() {
  try {
    const { data } = await periodosService.vigente();
    periodoVigente.value = data.data;
  } catch {
    // 404: no hay periodo vigente
    periodoVigente.value = null;
  }
}

async function cargar() {
  cargando.value = true;
  errorCarga.value = null;

  try {
    const { data } = await periodosService.listar({
      page: pagina.value,
      limit: POR_PAGINA,
    });

    periodos.value = data.data;
    totalPaginas.value = data.meta?.totalPages ?? 1;
  } catch (err) {
    errorCarga.value = obtenerMensaje(err, 'No se pudieron cargar los periodos.');
  } finally {
    cargando.value = false;
  }
}

function abrirNuevo() {
  limpiarMensajes();
  periodoEditando.value = null;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;
  mostrarFormulario.value = true;
}

function abrirEdicion(fila: Record<string, unknown>) {
  limpiarMensajes();
  periodoEditando.value = fila as unknown as Periodo;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;
  mostrarFormulario.value = true;
}

function cerrarFormulario() {
  mostrarFormulario.value = false;
  periodoEditando.value = null;
}

async function guardar(payload: PeriodoPayload) {
  guardando.value = true;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;

  try {
    if (periodoEditando.value) {
      const original = periodoEditando.value;
      const cambios: Partial<PeriodoPayload> = {};

      for (const clave of Object.keys(payload) as (keyof PeriodoPayload)[]) {
        if (payload[clave] !== original[clave]) {
          cambios[clave] = payload[clave];
        }
      }

      if (Object.keys(cambios).length > 0) {
        await periodosService.actualizar(original.id, cambios);
      }

      mensajeExito.value = 'Periodo actualizado correctamente.';
    } else {
      await periodosService.crear(payload);
      mensajeExito.value = 'Periodo creado correctamente.';
    }

    cerrarFormulario();
    await Promise.all([cargar(), cargarVigente()]);
  } catch (err) {
    errorGuardado.value = err;

    // Los 422 se muestran junto a cada campo; el resto (por ejemplo 409 de clave repetida), como mensaje general
    if (!isAxiosError(err) || err.response?.status !== 422) {
      mensajeErrorGuardado.value = obtenerMensaje(err, 'No se pudo guardar el periodo.');
    }
  } finally {
    guardando.value = false;
  }
}

function pedirVigente(fila: Record<string, unknown>) {
  limpiarMensajes();
  periodoAVigente.value = fila as unknown as Periodo;
  modalVigenteAbierto.value = true;
}

async function confirmarVigente() {
  if (!periodoAVigente.value) return;

  definiendo.value = true;

  try {
    await periodosService.definirVigente(periodoAVigente.value.id);
    modalVigenteAbierto.value = false;
    mensajeExito.value = 'Periodo vigente actualizado correctamente.';
    await Promise.all([cargar(), cargarVigente()]);
  } catch (err) {
    modalVigenteAbierto.value = false;
    mensajeError.value = obtenerMensaje(err, 'No se pudo definir el periodo vigente.');
  } finally {
    definiendo.value = false;
    periodoAVigente.value = null;
  }
}

function pedirEliminar(fila: Record<string, unknown>) {
  limpiarMensajes();
  periodoAEliminar.value = fila as unknown as Periodo;
  modalEliminarAbierto.value = true;
}

async function confirmarEliminar() {
  if (!periodoAEliminar.value) return;

  eliminando.value = true;

  try {
    await periodosService.eliminar(periodoAEliminar.value.id);
    modalEliminarAbierto.value = false;
    mensajeExito.value = 'Periodo eliminado correctamente.';

    if (periodos.value.length === 1 && pagina.value > 1) {
      pagina.value -= 1; // el watch recarga la lista
    } else {
      await cargar();
    }

    await cargarVigente();
  } catch (err) {
    modalEliminarAbierto.value = false;

    mensajeError.value =
      obtenerCodigoError(err) === 'RESOURCE_HAS_DEPENDENCIES'
        ? 'No se puede eliminar: el periodo tiene asignaciones o materiales asociados.'
        : obtenerMensaje(err, 'No se pudo eliminar el periodo.');
  } finally {
    eliminando.value = false;
    periodoAEliminar.value = null;
  }
}

watch(pagina, cargar);

onMounted(() => {
  cargarVigente();
  cargar();
});
</script>

<template>
  <section class="vista">
    <header class="vista-encabezado">
      <h1 class="vista-titulo">
        Periodos académicos
      </h1>

      <button
        v-if="!mostrarFormulario"
        type="button"
        class="boton-nuevo"
        @click="abrirNuevo"
      >
        Nuevo periodo
      </button>
    </header>

    <p
      class="vigente"
      :class="{ 'vigente-vacio': !periodoVigente }"
    >
      <template v-if="periodoVigente">
        Periodo vigente: <strong>{{ periodoVigente.name }}</strong>
        ({{ formatearFecha(periodoVigente.startDate) }} al {{ formatearFecha(periodoVigente.endDate) }})
      </template>
      <template v-else>
        No hay un periodo vigente definido.
      </template>
    </p>

    <p
      v-if="mensajeExito"
      class="aviso aviso-exito"
      role="status"
    >
      {{ mensajeExito }}
    </p>

    <p
      v-if="mensajeError"
      class="aviso aviso-error"
      role="alert"
    >
      {{ mensajeError }}
    </p>

    <FormularioPeriodo
      v-if="mostrarFormulario"
      :periodo="periodoEditando"
      :guardando="guardando"
      :error-api="errorGuardado"
      :mensaje-error="mensajeErrorGuardado"
      @guardar="guardar"
      @cancelar="cerrarFormulario"
    />

    <ErrorState
      v-if="errorCarga"
      :message="errorCarga"
    />

    <template v-else>
      <DataTable
        :columns="columnas"
        :rows="periodos"
        :loading="cargando"
        empty-message="No hay periodos registrados."
      >
        <template #cell-startDate="{ value }">
          {{ formatearFecha(value) }}
        </template>

        <template #cell-endDate="{ value }">
          {{ formatearFecha(value) }}
        </template>

        <template #cell-isCurrent="{ value }">
          {{ value ? 'Sí' : 'No' }}
        </template>

        <template #actions="{ row }">
          <button
            type="button"
            class="boton-fila"
            @click="abrirEdicion(row)"
          >
            Editar
          </button>

          <button
            v-if="!row.isCurrent"
            type="button"
            class="boton-fila"
            @click="pedirVigente(row)"
          >
            Definir como vigente
          </button>

          <button
            type="button"
            class="boton-fila boton-fila-peligro"
            @click="pedirEliminar(row)"
          >
            Eliminar
          </button>
        </template>
      </DataTable>

      <PaginationBar
        v-if="totalPaginas > 1"
        v-model:page="pagina"
        :total-pages="totalPaginas"
      />
    </template>

    <ConfirmModal
      v-model="modalVigenteAbierto"
      title="Definir periodo vigente"
      :message="mensajeVigente"
      confirm-text="Definir como vigente"
      :loading="definiendo"
      @confirm="confirmarVigente"
    />

    <ConfirmModal
      v-model="modalEliminarAbierto"
      title="Eliminar periodo"
      :message="mensajeEliminar"
      confirm-text="Eliminar"
      :loading="eliminando"
      @confirm="confirmarEliminar"
    />
  </section>
</template>

<style scoped>
.vista {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 72rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}

.vista-encabezado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.vista-titulo {
  margin: 0;
  font-size: 1.5rem;
}

.vigente {
  margin: 0;
  padding: .75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.vigente-vacio {
  color: var(--color-text-secondary);
}

.boton-nuevo {
  padding: .6rem 1.1rem;
  border: none;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: #fff;
  cursor: pointer;
}

.boton-nuevo:hover {
  background: var(--color-primary-hover);
}

.aviso {
  margin: 0;
  padding: .75rem 1rem;
  border-radius: var(--radius-sm);
}

.aviso-exito {
  background: var(--color-success-background);
  color: var(--color-success-text);
}

.aviso-error {
  background: var(--color-danger-background);
  color: var(--color-danger);
}

.boton-fila {
  padding: .35rem .75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  cursor: pointer;
}

.boton-fila-peligro {
  border-color: var(--color-danger);
  color: var(--color-danger);
}
</style>