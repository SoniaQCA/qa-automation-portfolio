const { test, expect } = require('@playwright/test');
const { createSession, createUser, uniqueName, TOKEN_ERROR } = require('../../helpers/serverest');

/**
 * Access control checks (OWASP API Security Top 10: API1 BOLA/IDOR,
 * API2 Broken Authentication, API5 Broken Function Level Authorization).
 *
 * Convention: a test marked `test.fail()` documents a KNOWN FINDING.
 * It asserts the secure behavior we expect; while the API is vulnerable the
 * assertion fails and the suite stays green. If the API gets fixed, Playwright
 * reports the test as "unexpectedly passed", which tells us to remove the mark.
 */

const newProduct = () => ({ nome: uniqueName('Seguranca'), preco: 10, descricao: 'x', quantidade: 1 });

test.describe('Authentication on protected routes', () => {
  test('creating a product without a token is rejected (401)', async ({ request }) => {
    const response = await request.post('/produtos', { data: newProduct() });
    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ message: TOKEN_ERROR });
  });

  test('a forged token is rejected (401)', async ({ request }) => {
    const response = await request.post('/produtos', {
      headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.e30.forged-signature' },
      data: newProduct(),
    });
    expect(response.status()).toBe(401);
  });

  test('a token without the Bearer scheme is rejected (401)', async ({ request }) => {
    const { token } = await createSession(request, { admin: true });
    const response = await request.post('/produtos', {
      headers: { Authorization: token.replace('Bearer ', '') },
      data: newProduct(),
    });
    expect(response.status()).toBe(401);
  });

  test('the token of a deleted user stops working (401)', async ({ request }) => {
    const { user, headers } = await createSession(request);
    await request.delete(`/usuarios/${user._id}`);

    const response = await request.post('/carrinhos', { headers, data: { produtos: [] } });
    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ message: TOKEN_ERROR });
  });

  test('login does not reveal whether an e-mail is registered', async ({ request }) => {
    const user = await createUser(request);

    const wrongPassword = await request.post('/login', { data: { email: user.email, password: 'errada' } });
    const unknownEmail = await request.post('/login', {
      data: { email: 'nao.existe@example.com', password: 'errada' },
    });

    expect(wrongPassword.status()).toBe(unknownEmail.status());
    expect(await wrongPassword.json()).toEqual(await unknownEmail.json());
  });
});

test.describe('Authorization by role', () => {
  test('a regular customer cannot create products (403)', async ({ request }) => {
    const { headers } = await createSession(request);
    const response = await request.post('/produtos', { headers, data: newProduct() });
    expect(response.status()).toBe(403);
    expect(await response.json()).toEqual({ message: 'Rota exclusiva para administradores' });
  });

  test('a regular customer cannot delete products (403)', async ({ request }) => {
    const admin = await createSession(request, { admin: true });
    const customer = await createSession(request);
    const created = await request.post('/produtos', { headers: admin.headers, data: newProduct() });
    const { _id } = await created.json();

    const response = await request.delete(`/produtos/${_id}`, { headers: customer.headers });
    expect(response.status()).toBe(403);
    expect((await request.get(`/produtos/${_id}`)).status()).toBe(200);
  });

  test('an admin can create products (201)', async ({ request }) => {
    const { headers } = await createSession(request, { admin: true });
    const response = await request.post('/produtos', { headers, data: newProduct() });
    expect(response.status()).toBe(201);
  });
});

test.describe('Known findings in ServeRest (documented with test.fail)', () => {
  test('FINDING-01: user data must not be readable without authentication', async ({ request }) => {
    test.fail(true, 'ServeRest: GET /usuarios/{id} answers 200 with no token (BOLA / IDOR)');
    const victim = await createUser(request);

    const response = await request.get(`/usuarios/${victim._id}`);
    expect(response.status()).toBe(401);
  });

  test('FINDING-02: password must never be returned by the API', async ({ request }) => {
    test.fail(true, 'ServeRest: user payload includes the password in plain text');
    const victim = await createUser(request);

    const body = await (await request.get(`/usuarios/${victim._id}`)).json();
    expect(body).not.toHaveProperty('password');
  });

  test('FINDING-03: anonymous requests must not promote a user to admin', async ({ request }) => {
    test.fail(true, 'ServeRest: PUT /usuarios/{id} with no token can set administrador=true');
    const victim = await createUser(request);

    const response = await request.put(`/usuarios/${victim._id}`, {
      data: { nome: victim.nome, email: victim.email, password: victim.password, administrador: 'true' },
    });
    expect(response.status()).toBe(401);
  });
});
