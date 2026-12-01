import api from '@/services/api';
import { asignacionesService } from '@/services/asignaciones.service';

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('asignacionesService', () => {

  test('listar consulta GET /subject-assignments con los filtros', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { data: [] } });

    await asignacionesService.listar({ page: 1, academicPeriodId: 2 });

    expect(api.get).toHaveBeenCalledWith('/subject-assignments', {
      params: { page: 1, academicPeriodId: 2 },
    });
  });

  test('crear usa POST /subject-assignments sin assignedBy', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { data: {} } });

    const asignacion = {
      subjectId: 3,
      teacherId: 7,
      academicPeriodId: 2,
      groupCode: '8SC',
    };

    await asignacionesService.crear(asignacion);

    expect(api.post).toHaveBeenCalledWith('/subject-assignments', asignacion);
  });

  test('eliminar usa DELETE /subject-assignments/:id', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: { data: null } });

    await asignacionesService.eliminar(5);

    expect(api.delete).toHaveBeenCalledWith('/subject-assignments/5');
  });

});