import { mount } from '@vue/test-utils';

import FormularioMateria
  from '@/components/admin/FormularioMateria.vue';

describe('FormularioMateria', () => {

  const carreras = [
    { value: 1, label: 'ISC - Ingeniería en Sistemas Computacionales' },
  ];

  function montar() {
    return mount(FormularioMateria, {
      props: { carreras },
    });
  }

  async function llenarBase(wrapper: ReturnType<typeof montar>, semestre: string) {
    await wrapper.find('#materia-careerId').setValue('1');
    await wrapper.find('#materia-code').setValue('DSD-2303');
    await wrapper.find('#materia-name').setValue('Desarrollo de Servicios Web');
    await wrapper.find('#materia-semester').setValue(semestre);
  }

  test('muestra errores y no envía si hay campos vacíos', async () => {
    const wrapper = montar();

    await wrapper.find('form').trigger('submit');

    expect(wrapper.text()).toContain('Este campo es obligatorio.');
    expect(wrapper.emitted('guardar')).toBeUndefined();
  });

  test('rechaza un semestre fuera de 1 a 12', async () => {
    const wrapper = montar();

    await llenarBase(wrapper, '13');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.text()).toContain('El semestre debe estar entre 1 y 12.');
    expect(wrapper.emitted('guardar')).toBeUndefined();
  });

  test('rechaza créditos que no son enteros', async () => {
    const wrapper = montar();

    await llenarBase(wrapper, '8');
    await wrapper.find('#materia-creditsTheory').setValue('2.5');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.text()).toContain('Solo se permiten números.');
    expect(wrapper.emitted('guardar')).toBeUndefined();
  });

  test('emite los datos sin totalCredits cuando el formulario es válido', async () => {
    const wrapper = montar();

    await llenarBase(wrapper, '8');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('guardar')?.[0]).toEqual([
      {
        careerId: 1,
        code: 'DSD-2303',
        name: 'Desarrollo de Servicios Web',
        semester: 8,
        creditsTheory: 2,
        creditsPractice: 3,
        syllabusSummary: null,
        isActive: true,
      },
    ]);
  });

});