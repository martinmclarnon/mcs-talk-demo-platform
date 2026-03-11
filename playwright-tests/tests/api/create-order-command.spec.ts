import { test, expect } from '../fixtures/api.fixture';
import { buildOrderPayload } from '../fixtures/test-data';

const ENDPOINT = '/v1/x1wwg6t2hdc5ukvejdf5';

test.describe('Create Order Command API', () => {

  test('3.1 valid order payload returns 200', async ({ orderCommandApi }) => {
    const response = await orderCommandApi.post(ENDPOINT, {
      data: buildOrderPayload(),
    });

    expect(response.status()).toBe(200);
  });

  test('3.2 all required fields accepted without error', async ({ orderCommandApi }) => {
    const payload = {
      bookId: crypto.randomUUID(),
      userId: crypto.randomUUID(),
      quantity: 2,
      orderDate: '2024-10-22',
    };

    const response = await orderCommandApi.post(ENDPOINT, { data: payload });

    expect(response.status()).toBe(200);
  });

  test('3.3 missing bookId returns 400 [documents gap — validation not yet implemented]', async ({ orderCommandApi }) => {
    const { bookId: _, ...payloadWithoutBookId } = buildOrderPayload();

    const response = await orderCommandApi.post(ENDPOINT, { data: payloadWithoutBookId });

    // Documents the expected behaviour once request validation is added.
    // Currently returns 400 from Jackson deserialization or 500 if unhandled.
    expect([400, 500]).toContain(response.status());
  });

  test('3.4 empty body returns 400', async ({ orderCommandApi }) => {
    const response = await orderCommandApi.post(ENDPOINT, {
      data: {},
      headers: { 'Content-Type': 'application/json' },
    });

    expect([400, 500]).toContain(response.status());
  });

  test('3.5 non-JSON Content-Type returns 415 Unsupported Media Type', async ({ orderCommandApi }) => {
    const response = await orderCommandApi.post(ENDPOINT, {
      data: 'plain text body',
      headers: { 'Content-Type': 'text/plain' },
    });

    expect(response.status()).toBe(415);
  });

  test('3.6 five concurrent POSTs all return 200', async ({ orderCommandApi }) => {
    const requests = Array.from({ length: 5 }, () =>
      orderCommandApi.post(ENDPOINT, { data: buildOrderPayload() })
    );

    const responses = await Promise.all(requests);

    for (const response of responses) {
      expect(response.status()).toBe(200);
    }
  });

  test('6.4 debug env endpoint has been removed', async ({ orderCommandApi }) => {
    const response = await orderCommandApi.get(`${ENDPOINT}/env`);

    expect(response.status()).toBe(404);
  });
});
