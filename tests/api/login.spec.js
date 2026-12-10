const { test, expect } = require('@playwright/test');
const { createUser } = require('../../helpers/serverest');

test.describe('API /login', () => {
  test('valid credentials return a Bearer token', async ({ request }) => {
    const user = await createUser(request);

    const response = await request.post('/login', { data: { email: user.email, password: user.password } });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.message).toBe('Login realizado com sucesso');
    expect(body.authorization).toMatch(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/);
  });

  test('wrong password returns 401', async ({ request }) => {
    const user = await createUser(request);

    const response = await request.post('/login', { data: { email: user.email, password: 'errada' } });
    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ message: 'Email e/ou senha inválidos' });
  });

  test('missing fields return 400 with one message per field', async ({ request }) => {
    const response = await request.post('/login', { data: {} });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      email: 'email é obrigatório',
      password: 'password é obrigatório',
    });
  });
});
