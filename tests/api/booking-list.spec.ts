import { test, expect } from '@playwright/test';

test('booking list loads', async ({ request }) => {
  const response = await request.get('/booking');

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(Array.isArray(body)).toBe(true);
});

test('non-existent booking returns 404', async ({ request }) => {
  const response = await request.get('/booking/9999999');

  expect(response.status()).toBe(404);
});
