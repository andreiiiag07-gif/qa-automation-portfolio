import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { PASSWORD, users } from '../../test-data/users';
import { CartPage } from '../../pages/CartPage';

test.describe('Inventory and cart', () => {
  let inventory: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard, PASSWORD);
    inventory = new InventoryPage(page);
  });

  test('shows the full product list', async () => {
    await expect(inventory.items).toHaveCount(6);
  });

  test('sorts products by price, low to high', async () => {
    await inventory.sortBy('lohi');

    const prices = await inventory.getPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorts products by name, Z to A', async () => {
    await inventory.sortBy('za');

    const names = await inventory.itemNames.allTextContents();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('cart badge updates when adding and removing products', async () => {
    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.addToCart('Sauce Labs Bike Light');
    await expect(inventory.cartBadge).toHaveText('2');

    await inventory.removeFromCart('Sauce Labs Backpack');
    await expect(inventory.cartBadge).toHaveText('1');

    await inventory.removeFromCart('Sauce Labs Bike Light');
    await expect(inventory.cartBadge).toBeHidden();
  });

  test('added product appears in the cart', async ({ page }) => {
    const cart = new CartPage(page);

    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.openCart();

    await expect(cart.cartItems).toHaveCount(1);
    await expect(cart.cartItems).toContainText('Sauce Labs Backpack');
  });

  test('removed product disappears from the cart', async ({ page }) => {
    const cart = new CartPage(page);

    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.addToCart('Sauce Labs Bike Light');
    await inventory.openCart();

    await cart.removeItem('Sauce Labs Backpack');

    await expect(cart.cartItems).toHaveCount(1);
    await expect(cart.cartItems).toContainText('Sauce Labs Bike Light');
  });
});
