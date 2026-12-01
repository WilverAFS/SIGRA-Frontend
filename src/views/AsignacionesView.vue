<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { isAxiosError } from 'axios';
import DataTable from '@/components/ui/DataTable.vue';
import PaginationBar from '@/components/ui/PaginationBar.vue';
import ConfirmModal from '@/components/ui/ConfirmModal.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import BaseInput from '@/components/forms/BaseInput.vue';
import BaseSelect from '@/components/forms/BaseSelect.vue';
import FormularioAsignacion from '@/components/admin/FormularioAsignacion.vue';
import { asignacionesService } from '@/services/asignaciones.service';
import { materiasService } from '@/services/materias.service';
import { periodosService } from '@/services/periodos.service';
import { usuariosService } from '@/services/usuarios.service';
import { useAuthStore } from '@/stores/auth';
import { obtenerCodigoError } from '@/utils/errores-api';
import type { Asignacion, AsignacionPayload } from '@/types/asignaciones';
import type { Materia } from '@/types/materias';
import type { Periodo } from '@/types/periodos';
import type { Usuario } from '@/types/usuarios';
import type { SelectOption, TableColumn } from '@/types/ui';

const POR_PAGINA = 10;

const authStore = useAuthStore();
const esAdmin = computed(() => authStore.isAdmin);

const columnas: TableColumn[] = [
  { key: 'subject', label: 'Materia' },
  { key: 'teacher', label: 'Docente' },
  { key: 'academicPeriod', label: 'Periodo' },
  { key: 'groupCode', label: 'Grupo' },
];

// Lista
const asignaciones = ref<Asignacion[]>([]);
const cargando = ref(false);
const errorCarga = ref<string | null>(null);
const pagina = ref(1);
const totalPaginas = ref(1);

// Catálogos para los selectores y los nombres de respaldo
const materias = ref<Materia[]>([]);
const periodos = ref<Periodo[]>([]);
const docentes = ref<Usuario[]>([]);

const opcionesMaterias = computed<SelectOption[]>(() =>
  materias.value.map((materia) => ({
    value: materia.id,
    label: `${materia.code} - ${materia.name}`,
  }))
);

const opcionesPeriodos = computed<SelectOption[]>(() =>
  periodos.value.map((periodo) => ({
    value: periodo.id,
    label: periodo.name,
  }))
);

const opcionesDocentes = computed<SelectOption[]>(() =>
  docentes.value.map((docente) => ({
    value: docente.id,
    label: `${docente.lastName} ${docente.firstName}`,
  }))
);

const materiasPorId = computed(
  () => new Map(materias.value.map((m) => [m.id, `${m.code} - ${m.name}`]))
);
const periodosPorId = computed(
  () => new Map(periodos.value.map((p) => [p.id, p.name]))
);
const docentesPorId = computed(
  () => new Map(docentes.value.map((d) => [d.id, `${d.firstName} ${d.lastName}`]))
);

function textoMateria(fila: Record<string, unknown>): string {
  const asignacion = fila as unknown as Asignacion;

  if (asignacion.subject) {
    return `${asignacion.subject.code} - ${asignacion.subject.name}`;
  }
  return materiasPorId.value.get(asignacion.subjectId) ?? `Materia ${asignacion.subjectId}`;
}

function textoDocente(fila: Record<string, unknown>): string {
  const asignacion = fila as unknown as Asignacion;

  if (asignacion.teacher) {
    return `${asignacion.teacher.firstName} ${asignacion.teacher.lastName}`;
  }
  return docentesPorId.value.get(asignacion.teacherId) ?? `Docente ${asignacion.teacherId}`;
}

function textoPeriodo(fila: Record<string, unknown>): string {
  const asignacion = fila as unknown as Asignacion;

  if (asignacion.academicPeriod) {
    return asignacion.academicPeriod.name;
  }
  return periodosPorId.value.get(asignacion.academicPeriodId) ?? `Periodo ${asignacion.academicPeriodId}`;
}

// Filtros
const filtroMateria = ref<string | number>('');
const filtroDocente = ref<string | number>('');
const filtroPeriodo = ref<string | number>('');
const filtroGrupo = ref('');

// Formulario
const mostrarFormulario = ref(false);
const guardando = ref(false);
const errorGuardado = ref<unknown>(null);
const mensajeErrorGuardado = ref<string | null>(null);

// Eliminar
const modalEliminarAbierto = ref(false);
const asignacionAEliminar = ref<Asignacion | null>(null);
const eliminando = ref(false);

// Mensajes
const mensajeExito = ref<string | null>(null);
const mensajeError = ref<string | null>(null);

const mensajeEliminar = computed(() => {
  const asignacion = asignacionAEliminar.value;
  if (!asignacion) return '';

  const fila = asignacion as unknown as Record<string, unknown>;

  return `¿Eliminar la asignación de «${textoMateria(fila)}» a ${textoDocente(fila)} (grupo ${asignacion.groupCode})? No se borra la materia ni al docente.`;
});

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

async function cargarCatalogos() {
  try {
    const [respuestaMaterias, respuestaPeriodos] = await Promise.all([
      materiasService.listar({ page: 1, limit: 100, isActive: true }),
      periodosService.listar({ page: 1, limit: 100 }),
    ]);

    materias.value = respuestaMaterias.data.data;
    periodos.value = respuestaPeriodos.data.data;
  } catch {
    materias.value = [];
    periodos.value = [];
  }

  // Solo el ADMIN puede consultar usuarios
  if (esAdmin.value) {
    try {
      const { data } = await usuariosService.listar({
        page: 1,
        limit: 100,
        role: 'DOCENTE',
        isActive: true,
      });
      docentes.value = data.data;
    } catch {
      docentes.value = [];
    }
  }
}

async function cargar() {
  cargando.value = true;
  errorCarga.value = null;

  try {
    const { data } = await asignacionesService.listar({
      page: pagina.value,
      limit: POR_PAGINA,
      subjectId: filtroMateria.value === '' ? undefined : Number(filtroMateria.value),
      teacherId:
        esAdmin.value && filtroDocente.value !== ''
          ? Number(filtroDocente.value)
          : undefined,
      academicPeriodId:
        filtroPeriodo.value === '' ? undefined : Number(filtroPeriodo.value),
      groupCode: filtroGrupo.value.trim() || undefined,
    });

    asignaciones.value = data.data;
    totalPaginas.value = data.meta?.totalPages ?? 1;
  } catch (err) {
    errorCarga.value = obtenerMensaje(err, 'No se pudieron cargar las asignaciones.');
  } finally {
    cargando.value = false;
  }
}

function aplicarFiltros() {
  limpiarMensajes();

  if (pagina.value !== 1) {
    pagina.value = 1;
  } else {
    cargar();
  }
}

function limpiarFiltros() {
  filtroMateria.value = '';
  filtroDocente.value = '';
  filtroPeriodo.value = '';
  filtroGrupo.value = '';
  aplicarFiltros();
}

function abrirNuevo() {
  limpiarMensajes();
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;
  mostrarFormulario.value = true;
}

function cerrarFormulario() {
  mostrarFormulario.value = false;
}

async function guardar(payload: AsignacionPayload) {
  guardando.value = true;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;

  try {
    await asignacionesService.crear(payload);
    mensajeExito.value = 'Asignación creada correctamente.';

    cerrarFormulario();
    await cargar();
  } catch (err) {
    errorGuardado.value = err;

    if (obtenerCodigoError(err) === 'ASSIGNMENT_DUPLICATED') {
      mensajeErrorGuardado.value =
        'Ya existe una asignación con esa materia, docente, periodo y grupo.';
    } else if (!isAxiosError(err) || err.response?.status !== 422) {
      // Los 422 se muestran junto a cada campo; el resto, como mensaje general
      mensajeErrorGuardado.value = obtenerMensaje(err, 'No se pudo guardar la asignación.');
    }
  } finally {
    guardando.value = false;
  }
}

function pedirEliminar(fila: Record<string, unknown>) {
  limpiarMensajes();
  asignacionAEliminar.value = fila as unknown as Asignacion;
  modalEliminarAbierto.value = true;
}

async function confirmarEliminar() {
  if (!asignacionAEliminar.value) return;

  eliminando.value = true;

  try {
    await asignacionesService.eliminar(asignacionAEliminar.value.id);
    modalEliminarAbierto.value = false;
    mensajeExito.value = 'Asignación eliminada correctamente.';

    if (asignaciones.value.length === 1 && pagina.value > 1) {
      pagina.value -= 1;
    } else {
      await cargar();
    }
  } catch (err) {
    modalEliminarAbierto.value = false;
    mensajeError.value = obtenerMensaje(err, 'No se pudo eliminar la asignación.');
  } finally {
    eliminando.value = false;
    asignacionAEliminar.value = null;
  }
}

watch(pagina, cargar);

onMounted(() => {
  cargarCatalogos();
  cargar();
});
</script>

<template>
  <section class="vista">
    <header class="vista-encabezado">
      <h1 class="vista-titulo">
        {{ esAdmin ? 'Asignaciones de carga académica' : 'Mis asignaciones' }}
      </h1>

      <button
        v-if="esAdmin && !mostrarFormulario"
        type="button"
        class="boton-nuevo"
        @click="abrirNuevo"
      >
        Nueva asignación
      </button>
    </header>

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

    <FormularioAsignacion
      v-if="esAdmin && mostrarFormulario"
      :materias="opcionesMaterias"
      :docentes="opcionesDocentes"
      :periodos="opcionesPeriodos"
      :guardando="guardando"
      :error-api="errorGuardado"
      :mensaje-error="mensajeErrorGuardado"
      @guardar="guardar"
      @cancelar="cerrarFormulario"
    />

    <form
      v-if="!mostrarFormulario"
      class="filtros"
      @submit.prevent="aplicarFiltros"
    >
      <BaseSelect
        id="filtro-materia"
        v-model="filtroMateria"
        label="Materia"
        placeholder="Todas"
        :options="opcionesMaterias"
      />

      <BaseSelect
        v-if="esAdmin"
        id="filtro-docente"
        v-model="filtroDocente"
        label="Docente"
        placeholder="Todos"
        :options="opcionesDocentes"
      />

      <BaseSelect
        id="filtro-periodo"
        v-model="filtroPeriodo"
        label="Periodo"
        placeholder="Todos"
        :options="opcionesPeriodos"
      />

      <BaseInput
        id="filtro-grupo"
        v-model="filtroGrupo"
        label="Grupo"
        placeholder="8SC"
      />

      <div class="filtros-acciones">
        <button
          type="submit"
          class="boton-nuevo"
        >
          Buscar
        </button>

        <button
          type="button"
          class="boton-fila"
          @click="limpiarFiltros"
        >
          Limpiar
        </button>
      </div>
    </form>

    <ErrorState
      v-if="errorCarga"
      :message="errorCarga"
    />

    <template v-else>
      <DataTable
        :columns="columnas"
        :rows="asignaciones"
        :loading="cargando"
        empty-message="No hay asignaciones que coincidan."
      >
        <template #cell-subject="{ row }">
          {{ textoMateria(row) }}
        </template>

        <template #cell-teacher="{ row }">
          {{ textoDocente(row) }}
        </template>

        <template #cell-academicPeriod="{ row }">
          {{ textoPeriodo(row) }}
        </template>

        <template
          v-if="esAdmin"
          #actions="{ row }"
        >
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
      v-model="modalEliminarAbierto"
      title="Eliminar asignación"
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

.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem;
}

.filtros-acciones {
  display: flex;
  gap: .5rem;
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