const { test, expect } = require('../../fixtures/test');

test.describe('Cart', () => {
  test('badge counts the items added', async ({ loggedIn }) => {
    await loggedIn.addToCart('sauce-labs-backpack');
    await loggedIn.addToCart('sauce-labs-bike-light');
    await expect(loggedIn.cartBadge).toHaveText('2');
  });

  test('removing an item updates the badge', async ({ loggedIn }) => {
    await loggedIn.addToCart('sauce-labs-backpack');
    await loggedIn.addToCart('sauce-labs-bike-light');
    await loggedIn.removeFromCart('sauce-labs-backpack');
    await expect(loggedIn.cartBadge).toHaveText('1');
  });

  test('cart page lists exactly the items added', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('sauce-labs-backpack');
    await loggedIn.addToCart('sauce-labs-onesie');
    await loggedIn.openCart();
    await expect(cartPage.itemNames).toHaveText(['Sauce Labs Backpack', 'Sauce Labs Onesie']);
  });
});
