// Contrato v1.2: 5.4.7 (SubjectResource) y 5.5.10 (SubjectRequest)

export type Materia = {
  id: number;
  careerId: number;
  code: string;
  name: string;
  semester: number;
  creditsTheory: number;
  creditsPractice: number;
  totalCredits: number; // calculado por el backend, solo lectura
  syllabusSummary: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

// totalCredits NO se envía nunca
export type MateriaPayload = {
  careerId: number;
  code: string;
  name: string;
  semester: number;
  creditsTheory: number;
  creditsPractice: number;
  syllabusSummary: string | null;
  isActive: boolean;
};

export type FiltrosMaterias = {
  page?: number;
  limit?: number;
  search?: string;
  careerId?: number;
  semester?: number;
  isActive?: boolean;
};