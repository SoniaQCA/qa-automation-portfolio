const { test, expect } = require('../../fixtures/test');

// Access control at the UI level: internal pages must not open without a session.
test.describe('Session and route protection', () => {
  const protectedRoutes = ['/inventory.html', '/cart.html', '/checkout-step-one.html'];

  for (const route of protectedRoutes) {
    test(`${route} without login redirects to the login page`, async ({ page, loginPage }) => {
      await page.goto(route);
      await expect(page).toHaveURL(/saucedemo\.com\/?$/);
      await expect(loginPage.error).toContainText(`You can only access '${route}' when you are logged in.`);
    });
  }

  test('after logout, the product list is no longer reachable', async ({ page, loggedIn, loginPage }) => {
    await loggedIn.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
