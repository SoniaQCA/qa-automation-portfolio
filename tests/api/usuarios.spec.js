const { test, expect } = require('@playwright/test');
const { createUser, uniqueEmail } = require('../../helpers/serverest');

test.describe('API /usuarios', () => {
  test('creates a user and returns it by id', async ({ request }) => {
    const user = await createUser(request);

    const response = await request.get(`/usuarios/${user._id}`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      _id: user._id,
      nome: user.nome,
      email: user.email,
      administrador: 'false',
    });
  });

  test('rejects a duplicated e-mail', async ({ request }) => {
    const user = await createUser(request);

    const response = await request.post('/usuarios', {
      data: { nome: 'Outra Pessoa', email: user.email, password: 'x', administrador: 'false' },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'Este email já está sendo usado' });
  });

  test('lists every missing required field in one response', async ({ request }) => {
    const response = await request.post('/usuarios', { data: {} });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      nome: 'nome é obrigatório',
      email: 'email é obrigatório',
      password: 'password é obrigatório',
      administrador: 'administrador é obrigatório',
    });
  });

  test('rejects an invalid e-mail format', async ({ request }) => {
    const response = await request.post('/usuarios', {
      data: { nome: 'Teste', email: 'sem-arroba', password: 'x', administrador: 'false' },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ email: 'email deve ser um email válido' });
  });

  test('updates a user', async ({ request }) => {
    const user = await createUser(request);
    const newEmail = uniqueEmail('editado');

    const update = await request.put(`/usuarios/${user._id}`, {
      data: { nome: 'Nome Editado', email: newEmail, password: user.password, administrador: 'false' },
    });
    expect(update.status()).toBe(200);

    const read = await request.get(`/usuarios/${user._id}`);
    expect(await read.json()).toMatchObject({ nome: 'Nome Editado', email: newEmail });
  });

  test('deleted user is no longer found', async ({ request }) => {
    const user = await createUser(request);

    const remove = await request.delete(`/usuarios/${user._id}`);
    expect(remove.status()).toBe(200);
    expect(await remove.json()).toEqual({ message: 'Registro excluído com sucesso' });

    const read = await request.get(`/usuarios/${user._id}`);
    expect(read.status()).toBe(400);
    expect(await read.json()).toEqual({ message: 'Usuário não encontrado' });
  });
});
