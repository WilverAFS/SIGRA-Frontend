import { mount } from '@vue/test-utils';

import FormularioPeriodo
  from '@/components/admin/FormularioPeriodo.vue';

describe('FormularioPeriodo', () => {

  async function llenar(
    wrapper: ReturnType<typeof mount>,
    inicio: string,
    fin: string
  ) {
    await wrapper.find('#periodo-code').setValue('2026-2');
    await wrapper.find('#periodo-name').setValue('Agosto - Diciembre 2026');
    await wrapper.find('#periodo-startDate').setValue(inicio);
    await wrapper.find('#periodo-endDate').setValue(fin);
  }

  test('muestra errores y no envía si hay campos vacíos', async () => {
    const wrapper = mount(FormularioPeriodo);

    await wrapper.find('form').trigger('submit');

    expect(wrapper.text()).toContain('Este campo es obligatorio.');
    expect(wrapper.emitted('guardar')).toBeUndefined();
  });

  test('rechaza una fecha de fin que no es posterior a la de inicio', async () => {
    const wrapper = mount(FormularioPeriodo);

    await llenar(wrapper, '2026-12-11', '2026-08-24');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.text()).toContain('La fecha de fin debe ser posterior a la de inicio.');
    expect(wrapper.emitted('guardar')).toBeUndefined();
  });

  test('emite los datos sin isCurrent cuando el formulario es válido', async () => {
    const wrapper = mount(FormularioPeriodo);

    await llenar(wrapper, '2026-08-24', '2026-12-11');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('guardar')?.[0]).toEqual([
      {
        code: '2026-2',
        name: 'Agosto - Diciembre 2026',
        startDate: '2026-08-24',
        endDate: '2026-12-11',
      },
    ]);
  });

});