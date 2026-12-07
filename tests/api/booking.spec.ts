import { test, expect, type APIRequestContext } from '@playwright/test';

/**
 * REST API tests for Restful Booker (https://restful-booker.herokuapp.com),
 * a public practice API. The admin credentials below are the documented demo ones.
 *
 * The tests run serially: they create a booking, then read, update,
 * partially update and finally delete the same booking.
 */
test.describe.configure({ mode: 'serial' });

const newBooking = {
  firstname: 'Marius',
  lastname: 'Tester',
  totalprice: 250,
  depositpaid: true,
  bookingdates: { checkin: '2027-03-01', checkout: '2027-03-05' },
  additionalneeds: 'Breakfast',
};

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', {
    data: { username: 'admin', password: 'password123' },
  });
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.token).toBeTruthy();
  return body.token;
}

test.describe('Booking API (CRUD)', () => {
  let bookingId: number;
  let token: string;

  test.beforeAll(async ({ request }) => {
    token = await getToken(request);
  });

  test('health check responds', async ({ request }) => {
    const response = await request.get('/ping');
    expect(response.status()).toBe(201);
  });

  test('POST /booking creates a booking', async ({ request }) => {
    const response = await request.post('/booking', { data: newBooking });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.bookingid).toBe('number');
    expect(body.booking).toMatchObject(newBooking);

    bookingId = body.bookingid;
  });

  test('GET /booking/:id returns the created booking', async ({ request }) => {
    const response = await request.get(`/booking/${bookingId}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(newBooking);
  });

  test('PUT /booking/:id updates the whole booking', async ({ request }) => {
    const updated = { ...newBooking, totalprice: 300, additionalneeds: 'Late checkout' };

    const response = await request.put(`/booking/${bookingId}`, {
      data: updated,
      headers: { Cookie: `token=${token}` },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(updated);
  });

  test('PATCH /booking/:id updates a single field', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      data: { firstname: 'Andrei' },
      headers: { Cookie: `token=${token}` },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.firstname).toBe('Andrei');
    expect(body.lastname).toBe(newBooking.lastname);
  });

  test('update without a token is rejected', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      data: { firstname: 'Intruder' },
    });

    expect(response.status()).toBe(403);
  });

  test('DELETE /booking/:id removes the booking', async ({ request }) => {
    const deleteResponse = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(deleteResponse.status()).toBe(201);

    const getResponse = await request.get(`/booking/${bookingId}`);
    expect(getResponse.status()).toBe(404);
  });
});

test.describe('Auth API', () => {
  test('invalid credentials do not return a token', async ({ request }) => {
    const response = await request.post('/auth', {
      data: { username: 'admin', password: 'wrong' },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });
});
