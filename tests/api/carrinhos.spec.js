const { test, expect } = require('@playwright/test');
const { createSession, createProduct } = require('../../helpers/serverest');

test.describe('API /carrinhos', () => {
  test('creating a cart reserves stock, cancelling gives it back', async ({ request }) => {
    const admin = await createSession(request, { admin: true });
    const customer = await createSession(request);
    const product = await createProduct(request, admin.headers, { quantidade: 5 });

    const cart = await request.post('/carrinhos', {
      headers: customer.headers,
      data: { produtos: [{ idProduto: product._id, quantidade: 2 }] },
    });
    expect(cart.status()).toBe(201);

    const afterCart = await (await request.get(`/produtos/${product._id}`)).json();
    expect(afterCart.quantidade).toBe(3);

    const cancel = await request.delete('/carrinhos/cancelar-compra', { headers: customer.headers });
    expect(cancel.status()).toBe(200);
    expect((await cancel.json()).message).toContain('Estoque dos produtos reabastecido');

    const afterCancel = await (await request.get(`/produtos/${product._id}`)).json();
    expect(afterCancel.quantidade).toBe(5);
  });

  test('a customer cannot have two open carts', async ({ request }) => {
    const admin = await createSession(request, { admin: true });
    const customer = await createSession(request);
    const product = await createProduct(request, admin.headers);
    const data = { produtos: [{ idProduto: product._id, quantidade: 1 }] };

    expect((await request.post('/carrinhos', { headers: customer.headers, data })).status()).toBe(201);

    const second = await request.post('/carrinhos', { headers: customer.headers, data });
    expect(second.status()).toBe(400);
    expect(await second.json()).toEqual({ message: 'Não é permitido ter mais de 1 carrinho' });
  });

  test('finishing a purchase keeps the stock reserved', async ({ request }) => {
    const admin = await createSession(request, { admin: true });
    const customer = await createSession(request);
    const product = await createProduct(request, admin.headers, { quantidade: 4 });

    await request.post('/carrinhos', {
      headers: customer.headers,
      data: { produtos: [{ idProduto: product._id, quantidade: 1 }] },
    });
    const finish = await request.delete('/carrinhos/concluir-compra', { headers: customer.headers });
    expect(finish.status()).toBe(200);

    const after = await (await request.get(`/produtos/${product._id}`)).json();
    expect(after.quantidade).toBe(3);
  });
});
