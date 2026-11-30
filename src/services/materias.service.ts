// Contrato v1.2, sección 6.6
import api from './api';
import type { FiltrosMaterias, Materia, MateriaPayload } from '@/types/materias';
import type { RespuestaElemento, RespuestaLista } from '@/types/institutos';

export const materiasService = {
  listar(params?: FiltrosMaterias) {
    return api.get<RespuestaLista<Materia>>('/subjects', { params });
  },

  obtener(id: number) {
    return api.get<RespuestaElemento<Materia>>(`/subjects/${id}`);
  },

  crear(payload: MateriaPayload) {
    return api.post<RespuestaElemento<Materia>>('/subjects', payload);
  },

  actualizar(id: number, payload: Partial<MateriaPayload>) {
    return api.patch<RespuestaElemento<Materia>>(`/subjects/${id}`, payload);
  },

  eliminar(id: number) {
    return api.delete(`/subjects/${id}`);
  },
};