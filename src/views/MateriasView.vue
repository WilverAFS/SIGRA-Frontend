<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { isAxiosError } from 'axios';
import DataTable from '@/components/ui/DataTable.vue';
import PaginationBar from '@/components/ui/PaginationBar.vue';
import ConfirmModal from '@/components/ui/ConfirmModal.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import BaseInput from '@/components/forms/BaseInput.vue';
import BaseSelect from '@/components/forms/BaseSelect.vue';
import FormularioMateria from '@/components/admin/FormularioMateria.vue';
import { materiasService } from '@/services/materias.service';
import { carrerasService } from '@/services/carreras.service';
import { useAuthStore } from '@/stores/auth';
import { obtenerCodigoError } from '@/utils/errores-api';
import type { Materia, MateriaPayload } from '@/types/materias';
import type { Carrera } from '@/types/carreras';
import type { SelectOption, TableColumn } from '@/types/ui';

const POR_PAGINA = 10;

const authStore = useAuthStore();
const esAdmin = computed(() => authStore.isAdmin);

const columnas: TableColumn[] = [
  { key: 'code', label: 'Clave' },
  { key: 'name', label: 'Nombre' },
  { key: 'careerId', label: 'Carrera' },
  { key: 'semester', label: 'Semestre' },
  { key: 'totalCredits', label: 'Créditos' },
  { key: 'isActive', label: 'Activa' },
];

const opcionesSemestres: SelectOption[] = Array.from({ length: 12 }, (_, indice) => ({
  value: indice + 1,
  label: `Semestre ${indice + 1}`,
}));

const opcionesEstado: SelectOption[] = [
  { value: 'true', label: 'Activas' },
  { value: 'false', label: 'Inactivas' },
];

// Lista
const materias = ref<Materia[]>([]);
const cargando = ref(false);
const errorCarga = ref<string | null>(null);
const pagina = ref(1);
const totalPaginas = ref(1);

// Carreras (selector, filtro y nombres de la tabla)
const carreras = ref<Carrera[]>([]);

const opcionesCarreras = computed<SelectOption[]>(() =>
  carreras.value.map((carrera) => ({
    value: carrera.id,
    label: `${carrera.shortName} - ${carrera.name}`,
  }))
);

const siglasCarreras = computed(
  () => new Map(carreras.value.map((carrera) => [carrera.id, carrera.shortName]))
);

function nombreCarrera(id: unknown): string {
  return siglasCarreras.value.get(Number(id)) ?? `Carrera ${id}`;
}

// Filtros
const busqueda = ref('');
const filtroCarrera = ref<string | number>('');
const filtroSemestre = ref<string | number>('');
const filtroEstado = ref<string | number>('');

// Formulario
const mostrarFormulario = ref(false);
const materiaEditando = ref<Materia | null>(null);
const guardando = ref(false);
const errorGuardado = ref<unknown>(null);
const mensajeErrorGuardado = ref<string | null>(null);

// Eliminar
const modalEliminarAbierto = ref(false);
const materiaAEliminar = ref<Materia | null>(null);
const eliminando = ref(false);

// Mensajes
const mensajeExito = ref<string | null>(null);
const mensajeError = ref<string | null>(null);

const mensajeEliminar = computed(() =>
  materiaAEliminar.value
    ? `¿Eliminar la materia «${materiaAEliminar.value.name}»? Esta acción no se puede deshacer.`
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

async function cargarCarreras() {
  try {
    const { data } = await carrerasService.listar({ page: 1, limit: 100 });
    carreras.value = data.data;
  } catch {
    carreras.value = [];
  }
}

async function cargar() {
  cargando.value = true;
  errorCarga.value = null;

  try {
    const { data } = await materiasService.listar({
      page: pagina.value,
      limit: POR_PAGINA,
      search: busqueda.value.trim() || undefined,
      careerId: filtroCarrera.value === '' ? undefined : Number(filtroCarrera.value),
      semester: filtroSemestre.value === '' ? undefined : Number(filtroSemestre.value),
      isActive: filtroEstado.value === '' ? undefined : filtroEstado.value === 'true',
    });

    materias.value = data.data;
    totalPaginas.value = data.meta?.totalPages ?? 1;
  } catch (err) {
    errorCarga.value = obtenerMensaje(err, 'No se pudieron cargar las materias.');
  } finally {
    cargando.value = false;
  }
}

function aplicarFiltros() {
  limpiarMensajes();

  if (pagina.value !== 1) {
    pagina.value = 1; // el watch recarga la lista
  } else {
    cargar();
  }
}

function limpiarFiltros() {
  busqueda.value = '';
  filtroCarrera.value = '';
  filtroSemestre.value = '';
  filtroEstado.value = '';
  aplicarFiltros();
}

function abrirNuevo() {
  limpiarMensajes();
  materiaEditando.value = null;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;
  mostrarFormulario.value = true;
}

function abrirEdicion(fila: Record<string, unknown>) {
  limpiarMensajes();
  materiaEditando.value = fila as unknown as Materia;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;
  mostrarFormulario.value = true;
}

function cerrarFormulario() {
  mostrarFormulario.value = false;
  materiaEditando.value = null;
}

async function guardar(payload: MateriaPayload) {
  guardando.value = true;
  errorGuardado.value = null;
  mensajeErrorGuardado.value = null;

  try {
    if (materiaEditando.value) {
      const original = materiaEditando.value;
      const cambios: Partial<MateriaPayload> = {};

      for (const clave of Object.keys(payload) as (keyof MateriaPayload)[]) {
        if (payload[clave] !== original[clave]) {
          (cambios as Record<string, unknown>)[clave] = payload[clave];
        }
      }

      if (Object.keys(cambios).length > 0) {
        await materiasService.actualizar(original.id, cambios);
      }

      mensajeExito.value = 'Materia actualizada correctamente.';
    } else {
      await materiasService.crear(payload);
      mensajeExito.value = 'Materia creada correctamente.';
    }

    cerrarFormulario();
    await cargar();
  } catch (err) {
    errorGuardado.value = err;

    // Los 422 se muestran junto a cada campo; el resto (por ejemplo 409 de clave repetida), como mensaje general
    if (!isAxiosError(err) || err.response?.status !== 422) {
      mensajeErrorGuardado.value = obtenerMensaje(err, 'No se pudo guardar la materia.');
    }
  } finally {
    guardando.value = false;
  }
}

function pedirEliminar(fila: Record<string, unknown>) {
  limpiarMensajes();
  materiaAEliminar.value = fila as unknown as Materia;
  modalEliminarAbierto.value = true;
}

async function confirmarEliminar() {
  if (!materiaAEliminar.value) return;

  eliminando.value = true;

  try {
    await materiasService.eliminar(materiaAEliminar.value.id);
    modalEliminarAbierto.value = false;
    mensajeExito.value = 'Materia eliminada correctamente.';

    if (materias.value.length === 1 && pagina.value > 1) {
      pagina.value -= 1; // el watch recarga la lista
    } else {
      await cargar();
    }
  } catch (err) {
    modalEliminarAbierto.value = false;

    mensajeError.value =
      obtenerCodigoError(err) === 'RESOURCE_HAS_DEPENDENCIES'
        ? 'No se puede eliminar: la materia tiene asignaciones o materiales asociados. Puedes desactivarla en su lugar.'
        : obtenerMensaje(err, 'No se pudo eliminar la materia.');
  } finally {
    eliminando.value = false;
    materiaAEliminar.value = null;
  }
}

watch(pagina, cargar);

onMounted(() => {
  cargarCarreras();
  cargar();
});
</script>

<template>
  <section class="vista">
    <header class="vista-encabezado">
      <h1 class="vista-titulo">
        Materias
      </h1>

      <button
        v-if="esAdmin && !mostrarFormulario"
        type="button"
        class="boton-nuevo"
        @click="abrirNuevo"
      >
        Nueva materia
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

    <FormularioMateria
      v-if="esAdmin && mostrarFormulario"
      :materia="materiaEditando"
      :carreras="opcionesCarreras"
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
      <BaseInput
        id="filtro-busqueda"
        v-model="busqueda"
        label="Buscar"
        placeholder="Nombre o clave"
      />

      <BaseSelect
        id="filtro-carrera"
        v-model="filtroCarrera"
        label="Carrera"
        placeholder="Todas"
        :options="opcionesCarreras"
      />

      <BaseSelect
        id="filtro-semestre"
        v-model="filtroSemestre"
        label="Semestre"
        placeholder="Todos"
        :options="opcionesSemestres"
      />

      <BaseSelect
        id="filtro-estado"
        v-model="filtroEstado"
        label="Estado"
        placeholder="Todas"
        :options="opcionesEstado"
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
        :rows="materias"
        :loading="cargando"
        empty-message="No hay materias que coincidan."
      >
        <template #cell-careerId="{ value }">
          {{ nombreCarrera(value) }}
        </template>

        <template #cell-isActive="{ value }">
          {{ value ? 'Sí' : 'No' }}
        </template>

        <template
          v-if="esAdmin"
          #actions="{ row }"
        >
          <button
            type="button"
            class="boton-fila"
            @click="abrirEdicion(row)"
          >
            Editar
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
      v-model="modalEliminarAbierto"
      title="Eliminar materia"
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