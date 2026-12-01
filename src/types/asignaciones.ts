// Contrato v1.2: 5.4.8 (SubjectAssignmentResource) y 5.5.11 (SubjectAssignmentRequest)

export type Asignacion = {
  id: number;
  subjectId: number;
  teacherId: number;
  academicPeriodId: number;
  groupCode: string;
  assignedBy: number | null;
  createdAt: string;
  // Proyecciones resumidas de solo lectura
  subject?: { id: number; code: string; name: string };
  teacher?: { id: number; firstName: string; lastName: string };
  academicPeriod?: { id: number; code: string; name: string };
};

// NO se envía: lo fija el backend con el token del administrador
export type AsignacionPayload = {
  subjectId: number;
  teacherId: number;
  academicPeriodId: number;
  groupCode: string;
};

export type FiltrosAsignaciones = {
  page?: number;
  limit?: number;
  teacherId?: number;
  subjectId?: number;
  academicPeriodId?: number;
  groupCode?: string;
};