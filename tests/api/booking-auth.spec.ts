import { test, expect } from '@playwright/test';

test('delete without token is rejected', async ({ request }) => {
  const createResponse = await request.post('/booking', {
    data: {
      firstname: 'Ana',
      lastname: 'Test',
      totalprice: 100,
      depositpaid: true,
      bookingdates: { checkin: '2027-05-01', checkout: '2027-05-03' },
    },
  });
  expect(createResponse.status()).toBe(200);

  const body = await createResponse.json();
  const id = body.bookingid;

  const deleteResponse = await request.delete(`/booking/${id}`);
  expect(deleteResponse.status()).toBe(403);

  const getResponse = await request.get(`/booking/${id}`);
  expect(getResponse.status()).toBe(200);

  const booking = await getResponse.json();
  expect(booking.firstname).toBe('Ana');
});
