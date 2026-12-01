
// Contrato v1.2, sección 6.7 (sin actualización en la v1)
import api from './api';
import type {
  Asignacion,
  AsignacionPayload,
  FiltrosAsignaciones,
} from '@/types/asignaciones';
import type { RespuestaElemento, RespuestaLista } from '@/types/institutos';

export const asignacionesService = {
  listar(params?: FiltrosAsignaciones) {
    return api.get<RespuestaLista<Asignacion>>('/subject-assignments', { params });
  },

  obtener(id: number) {
    return api.get<RespuestaElemento<Asignacion>>(`/subject-assignments/${id}`);
  },

  crear(payload: AsignacionPayload) {
    return api.post<RespuestaElemento<Asignacion>>('/subject-assignments', payload);
  },

  // Eliminación física: no borra la materia ni al docente
  eliminar(id: number) {
    return api.delete(`/subject-assignments/${id}`);
  },
};