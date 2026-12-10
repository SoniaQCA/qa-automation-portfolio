const { test, expect } = require('@playwright/test');
const { createSession, createProduct } = require('../../helpers/serverest');

test.describe('API /produtos', () => {
  /** @type {Record<string, string>} */
  let adminHeaders;

  test.beforeAll(async ({ request }) => {
    ({ headers: adminHeaders } = await createSession(request, { admin: true }));
  });

  test('admin creates a product that shows up by id and in the list', async ({ request }) => {
    const product = await createProduct(request, adminHeaders);

    const byId = await request.get(`/produtos/${product._id}`);
    expect(byId.status()).toBe(200);
    expect(await byId.json()).toMatchObject({
      nome: product.nome,
      preco: product.preco,
      quantidade: product.quantidade,
    });

    const list = await request.get('/produtos', { params: { nome: product.nome } });
    const body = await list.json();
    expect(body.quantidade).toBe(1);
    expect(body.produtos[0]._id).toBe(product._id);
  });

  test('rejects a duplicated product name', async ({ request }) => {
    const product = await createProduct(request, adminHeaders);

    const response = await request.post('/produtos', {
      headers: adminHeaders,
      data: { nome: product.nome, preco: 1, descricao: 'x', quantidade: 1 },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'Já existe produto com esse nome' });
  });

  test('admin updates price and stock', async ({ request }) => {
    const product = await createProduct(request, adminHeaders);

    const update = await request.put(`/produtos/${product._id}`, {
      headers: adminHeaders,
      data: { ...product, _id: undefined, preco: 99, quantidade: 3 },
    });
    expect(update.status()).toBe(200);

    const read = await request.get(`/produtos/${product._id}`);
    expect(await read.json()).toMatchObject({ preco: 99, quantidade: 3 });
  });

  test('admin deletes a product', async ({ request }) => {
    const product = await createProduct(request, adminHeaders);

    const remove = await request.delete(`/produtos/${product._id}`, { headers: adminHeaders });
    expect(remove.status()).toBe(200);

    const read = await request.get(`/produtos/${product._id}`);
    expect(read.status()).toBe(400);
  });
});
