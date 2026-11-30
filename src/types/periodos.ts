// Contrato v1.2, secciones 5.4.6 (AcademicPeriodResource) y 5.5.9 (AcademicPeriodRequest)

export type Periodo = {
  id: number;
  code: string;
  name: string;
  startDate: string; // AAAA-MM-DD
  endDate: string; // AAAA-MM-DD
  isCurrent: boolean;
  createdAt: string;
};

// isCurrent NO se envía nunca: solo cambia con set-current
export type PeriodoPayload = {
  code: string;
  name: string;
  startDate: string;
  endDate: string;
};

export type FiltrosPeriodos = {
  page?: number;
  limit?: number;
  isCurrent?: boolean;
};