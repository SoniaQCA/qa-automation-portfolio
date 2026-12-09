const { test, USERS, PASSWORD } = require('../../fixtures/test');

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user logs in and lands on the product list', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.expectLoaded();
  });

  test('locked out user sees a blocking message', async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  test('wrong password is rejected without revealing which field is wrong', async ({ loginPage }) => {
    await loginPage.login(USERS.standard, 'wrong_password');
    await loginPage.expectError('Username and password do not match any user in this service');
  });

  test('empty username is required', async ({ loginPage }) => {
    await loginPage.login('', PASSWORD);
    await loginPage.expectError('Username is required');
  });

  test('empty password is required', async ({ loginPage }) => {
    await loginPage.login(USERS.standard, '');
    await loginPage.expectError('Password is required');
  });
});
