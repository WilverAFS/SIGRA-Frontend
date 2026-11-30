import api from '@/services/api';
import { periodosService } from '@/services/periodos.service';

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('periodosService', () => {

  test('listar consulta GET /academic-periods', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { data: [] } });

    await periodosService.listar({ page: 1, limit: 10 });

    expect(api.get).toHaveBeenCalledWith('/academic-periods', {
      params: { page: 1, limit: 10 },
    });
  });

  test('vigente consulta GET /academic-periods/current', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { data: {} } });

    await periodosService.vigente();

    expect(api.get).toHaveBeenCalledWith('/academic-periods/current');
  });

  test('definirVigente usa PATCH set-current sin cuerpo', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { data: {} } });

    await periodosService.definirVigente(4);

    expect(api.patch).toHaveBeenCalledWith('/academic-periods/4/set-current');
  });

  test('actualizar usa PATCH con solo los campos enviados', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { data: {} } });

    await periodosService.actualizar(4, { name: 'Nuevo nombre' });

    expect(api.patch).toHaveBeenCalledWith('/academic-periods/4', {
      name: 'Nuevo nombre',
    });
  });

  test('eliminar usa DELETE /academic-periods/:id', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: { data: null } });

    await periodosService.eliminar(4);

    expect(api.delete).toHaveBeenCalledWith('/academic-periods/4');
  });

});