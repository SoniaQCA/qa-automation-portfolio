const { expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

/** Unique, readable test data so parallel tests never collide. */
function uniqueEmail(prefix = 'qa') {
  return `${prefix}.${randomUUID().slice(0, 8)}@example.com`;
}

function uniqueName(prefix = 'Produto') {
  return `${prefix} ${randomUUID().slice(0, 8)}`;
}

/**
 * Creates a user and returns its id and credentials.
 * @param {import('@playwright/test').APIRequestContext} request
 */
async function createUser(request, { admin = false } = {}) {
  const user = {
    nome: admin ? 'Admin QA' : 'Cliente QA',
    email: uniqueEmail(admin ? 'admin' : 'cliente'),
    password: 'Senha@123',
    administrador: String(admin),
  };
  const response = await request.post('/usuarios', { data: user });
  expect(response.status()).toBe(201);
  const { _id } = await response.json();
  return { ...user, _id };
}

/** Logs in and returns the "Bearer ..." token. */
async function login(request, email, password) {
  const response = await request.post('/login', { data: { email, password } });
  expect(response.status()).toBe(200);
  const body = await response.json();
  return body.authorization;
}

/** Creates a user and returns it already logged in. */
async function createSession(request, { admin = false } = {}) {
  const user = await createUser(request, { admin });
  const token = await login(request, user.email, user.password);
  return { user, token, headers: { Authorization: token } };
}

async function createProduct(request, adminHeaders, overrides = {}) {
  const product = { nome: uniqueName(), preco: 150, descricao: 'Produto de teste', quantidade: 10, ...overrides };
  const response = await request.post('/produtos', { data: product, headers: adminHeaders });
  expect(response.status()).toBe(201);
  const { _id } = await response.json();
  return { ...product, _id };
}

const TOKEN_ERROR = 'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais';

module.exports = { uniqueEmail, uniqueName, createUser, login, createSession, createProduct, TOKEN_ERROR };
