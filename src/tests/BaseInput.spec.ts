import { mount } from '@vue/test-utils';

import BaseInput
  from '@/components/forms/BaseInput.vue';

describe('BaseInput', () => {

  test('muestra label', () => {
    const wrapper = mount(
      BaseInput,
      {
        props: {
          id: 'email',
          label:
            'Correo electrónico',
          modelValue: '',
        },
      }
    );

    expect(
      wrapper.text()
    ).toContain(
      'Correo electrónico'
    );
  });

  test('sin toggle cuando el tipo no es password', () => {
    const wrapper = mount(
      BaseInput,
      {
        props: {
          id: 'email',
          label: 'Correo electrónico',
          type: 'email',
          modelValue: '',
        },
      }
    );

    expect(
      wrapper.find('[data-test="toggle-password"]').exists()
    ).toBe(false);
  });

  test('el ojo muestra y oculta la contraseña', async () => {
    const wrapper = mount(
      BaseInput,
      {
        props: {
          id: 'password',
          label: 'Contraseña',
          type: 'password',
          modelValue: 'Secreto1!',
        },
      }
    );

    const toggle = wrapper.find('[data-test="toggle-password"]');
    expect(toggle.exists()).toBe(true);

    const input = wrapper.find('#password');
    expect(input.attributes('type')).toBe('password');
    expect(toggle.attributes('aria-label')).toBe('Mostrar contraseña');

    await toggle.trigger('click');
    expect(input.attributes('type')).toBe('text');
    expect(toggle.attributes('aria-label')).toBe('Ocultar contraseña');

    await toggle.trigger('click');
    expect(input.attributes('type')).toBe('password');
  });

});