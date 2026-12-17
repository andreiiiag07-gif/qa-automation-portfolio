import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { PASSWORD, users } from '../../test-data/users';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('standard user can log in', async ({ page }) => {
    await loginPage.login(users.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('locked out user sees an error', async () => {
    await loginPage.login(users.lockedOut, PASSWORD);

    await expect(loginPage.errorMessage).toContainText('this user has been locked out');
  });

  test('wrong password is rejected', async () => {
    await loginPage.login(users.standard, 'wrong_password');

    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service',
    );
  });

  test('wrong username is rejected', async () => {
    await loginPage.login('standard_', PASSWORD);

    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service',
    );
  });

  // Data-driven negative cases: each empty field must be validated.
  const emptyFieldCases = [
    { username: '', password: PASSWORD, error: 'Username is required' },
    { username: users.standard, password: '', error: 'Password is required' },
  ];

  for (const { username, password, error } of emptyFieldCases) {
    test(`shows "${error}" when a field is empty`, async () => {
      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toContainText(error);
    });
  }
});
