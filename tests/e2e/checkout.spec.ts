import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { PASSWORD, users, customer } from '../../test-data/users';

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard, PASSWORD);
  });

  test('user can complete an order end to end', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    // Remember the prices shown in the shop, to check the total later.
    await inventory.sortBy('lohi');
    const prices = await inventory.getPrices();
    const expectedTotal = prices[0] + prices[1];

    const names = await inventory.itemNames.allTextContents();
    await inventory.addToCart(names[0]);
    await inventory.addToCart(names[1]);
    await inventory.openCart();

    await expect(cart.cartItems).toHaveCount(2);
    await cart.checkout();

    await checkout.fillCustomerInfo(customer.firstName, customer.lastName, customer.postalCode);
    expect(await checkout.getItemTotal()).toBeCloseTo(expectedTotal, 2);

    await checkout.finish();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });

  test('checkout requires the customer details', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.openCart();
    await cart.checkout();

    await checkout.fillCustomerInfo('', customer.lastName, customer.postalCode);
    await expect(checkout.errorMessage).toContainText('First Name is required');
  });
});
