const { test, expect } = require('../../fixtures/test');

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('sauce-labs-backpack');
    await loggedIn.addToCart('sauce-labs-bike-light');
    await loggedIn.openCart();
    await cartPage.checkout();
  });

  test('completes a purchase end to end', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ firstName: 'Ana', lastName: 'Silva', postalCode: '80000-000' });
    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('total equals item subtotal plus tax', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ firstName: 'Ana', lastName: 'Silva', postalCode: '80000-000' });

    const prices = (await checkoutPage.itemPrices.allTextContents()).map((t) => Number(t.replace('$', '')));
    const itemsSum = prices.reduce((a, b) => a + b, 0);
    const subtotal = await checkoutPage.amount(checkoutPage.subtotal);
    const tax = await checkoutPage.amount(checkoutPage.tax);
    const total = await checkoutPage.amount(checkoutPage.total);

    expect(subtotal).toBeCloseTo(itemsSum, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  const requiredFields = [
    { data: { lastName: 'Silva', postalCode: '80000-000' }, message: 'First Name is required' },
    { data: { firstName: 'Ana', postalCode: '80000-000' }, message: 'Last Name is required' },
    { data: { firstName: 'Ana', lastName: 'Silva' }, message: 'Postal Code is required' },
  ];

  for (const { data, message } of requiredFields) {
    test(`blocks checkout when missing: ${message}`, async ({ checkoutPage }) => {
      await checkoutPage.fillInformation(data);
      await expect(checkoutPage.error).toContainText(message);
    });
  }
});
