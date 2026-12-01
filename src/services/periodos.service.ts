// Contrato v1.2, sección 6.5
import api from './api';
import type { FiltrosPeriodos, Periodo, PeriodoPayload } from '@/types/periodos';
import type { RespuestaElemento, RespuestaLista } from '@/types/institutos';

export const periodosService = {
  listar(params?: FiltrosPeriodos) {
    return api.get<RespuestaLista<Periodo>>('/academic-periods', { params });
  },

  // 404 si ningún periodo está fijado como vigente
  vigente() {
    return api.get<RespuestaElemento<Periodo>>('/academic-periods/current');
  },

  obtener(id: number) {
    return api.get<RespuestaElemento<Periodo>>(`/academic-periods/${id}`);
  },

  crear(payload: PeriodoPayload) {
    return api.post<RespuestaElemento<Periodo>>('/academic-periods', payload);
  },

  actualizar(id: number, payload: Partial<PeriodoPayload>) {
    return api.patch<RespuestaElemento<Periodo>>(`/academic-periods/${id}`, payload);
  },

  // Sin cuerpo: marca este periodo como vigente y desmarca el anterior
  definirVigente(id: number) {
    return api.patch<RespuestaElemento<Periodo>>(`/academic-periods/${id}/set-current`);
  },

  eliminar(id: number) {
    return api.delete(`/academic-periods/${id}`);
  },
};