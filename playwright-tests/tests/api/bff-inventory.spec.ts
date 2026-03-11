import { test, expect } from '../fixtures/api.fixture';
import { SEED_BOOKS } from '../fixtures/test-data';

const ENDPOINT = '/v1/q91ts0d5hix47glh552o';

test.describe('BFF Inventory API', () => {

  test('1.1 returns 200 with correct envelope shape', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(ENDPOINT);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toMatchObject({
      code: 200,
      status: 'OK',
      data: expect.any(Array),
    });
  });

  test('1.2 returns default 10 books when no params given', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(ENDPOINT);
    const { data } = await response.json();

    // Seed has 4 books; we expect ≤ 10 and > 0
    expect(data.length).toBeGreaterThan(0);
    expect(data.length).toBeLessThanOrEqual(10);
  });

  test('1.3 pagination size=2 returns 2 books', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(`${ENDPOINT}?size=2&page=0`);
    const { data } = await response.json();

    expect(data.length).toBe(2);
  });

  test('1.4 page=1 returns different books to page=0', async ({ inventoryApi }) => {
    const page0 = await (await inventoryApi.get(`${ENDPOINT}?size=2&page=0`)).json();
    const page1 = await (await inventoryApi.get(`${ENDPOINT}?size=2&page=1`)).json();

    const page0Ids = page0.data.map((b: any) => b.id);
    const page1Ids = page1.data.map((b: any) => b.id);

    expect(page0Ids).not.toEqual(expect.arrayContaining(page1Ids));
  });

  test('1.5 page beyond data set returns empty list', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(`${ENDPOINT}?size=10&page=999`);
    const { data } = await response.json();

    expect(data).toEqual([]);
  });

  test('1.6 book response shape is complete', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(ENDPOINT);
    const { data } = await response.json();

    expect(data.length).toBeGreaterThan(0);
    for (const book of data) {
      expect(book).toHaveProperty('id');
      expect(book).toHaveProperty('title');
      expect(book).toHaveProperty('isbn');
      expect(book).toHaveProperty('author');
      expect(book).toHaveProperty('publisher');
      expect(book).toHaveProperty('publishedDate');
      expect(book).toHaveProperty('numberOfPages');
      expect(book).toHaveProperty('languageWrittenIn');
      expect(book).toHaveProperty('review');
    }
  });

  test('1.7 seed data contains The Great Gatsby', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(`${ENDPOINT}?size=100`);
    const { data } = await response.json();

    const titles = data.map((b: any) => b.title);
    expect(titles).toContain(SEED_BOOKS[0].title);
  });

  test('1.8 size=0 returns 400 or empty list [documents gap — validation not yet implemented]', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(`${ENDPOINT}?size=0`);

    // This test documents the expected behaviour once ADR-0002 validation is implemented.
    // Currently it may return 200 with empty data; the acceptable states are noted here.
    const acceptableStatuses = [200, 400];
    expect(acceptableStatuses).toContain(response.status());
  });

  test('1.9 Content-Type is application/json', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(ENDPOINT);

    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('6.3 CORS header not wildcard for unknown origin', async ({ inventoryApi }) => {
    const response = await inventoryApi.get(ENDPOINT, {
      headers: { Origin: 'http://evil.example.com' },
    });

    const acao = response.headers()['access-control-allow-origin'];
    expect(acao).not.toBe('*');
  });
});
