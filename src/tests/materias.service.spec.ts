import api from '@/services/api';
import { materiasService } from '@/services/materias.service';

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('materiasService', () => {

  test('listar consulta GET /subjects con los filtros', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { data: [] } });

    await materiasService.listar({ page: 1, careerId: 2, semester: 8 });

    expect(api.get).toHaveBeenCalledWith('/subjects', {
      params: { page: 1, careerId: 2, semester: 8 },
    });
  });

  test('crear usa POST /subjects', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { data: {} } });

    const materia = {
      careerId: 1,
      code: 'DSD-2303',
      name: 'Desarrollo de Servicios Web',
      semester: 8,
      creditsTheory: 2,
      creditsPractice: 3,
      syllabusSummary: null,
      isActive: true,
    };

    await materiasService.crear(materia);

    expect(api.post).toHaveBeenCalledWith('/subjects', materia);
  });

  test('actualizar usa PATCH con solo los campos enviados', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { data: {} } });

    await materiasService.actualizar(3, { name: 'Nuevo nombre' });

    expect(api.patch).toHaveBeenCalledWith('/subjects/3', { name: 'Nuevo nombre' });
  });

  test('eliminar usa DELETE /subjects/:id', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: { data: null } });

    await materiasService.eliminar(3);

    expect(api.delete).toHaveBeenCalledWith('/subjects/3');
  });

});