import { test, expect } from '../fixtures/api.fixture';
import { SEED_BOOKS } from '../fixtures/test-data';

const ENDPOINT = '/v1/vqjc110wa0tel38k75lw';

test.describe('BFF Blog API', () => {

  test('2.1 returns 200 with correct envelope shape', async ({ blogApi }) => {
    const response = await blogApi.get(ENDPOINT);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toMatchObject({
      code: 200,
      status: 'OK',
      data: expect.any(Array),
    });
  });

  test('2.2 blog items have id and post fields', async ({ blogApi }) => {
    const response = await blogApi.get(ENDPOINT);
    const { data } = await response.json();

    expect(data.length).toBeGreaterThan(0);
    for (const item of data) {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('post');
      expect(typeof item.id).toBe('string');
      expect(typeof item.post).toBe('string');
      expect(item.post.length).toBeGreaterThan(0);
    }
  });

  test('2.3 pagination size=2 returns 2 entries', async ({ blogApi }) => {
    const response = await blogApi.get(`${ENDPOINT}?size=2&page=0`);
    const { data } = await response.json();

    expect(data.length).toBe(2);
  });

  test('2.3 page=1 returns different entries than page=0', async ({ blogApi }) => {
    const page0 = await (await blogApi.get(`${ENDPOINT}?size=2&page=0`)).json();
    const page1 = await (await blogApi.get(`${ENDPOINT}?size=2&page=1`)).json();

    const page0Ids = page0.data.map((b: any) => b.id);
    const page1Ids = page1.data.map((b: any) => b.id);

    expect(page0Ids).not.toEqual(expect.arrayContaining(page1Ids));
  });

  test('2.4 seed data contains at least one blog post', async ({ blogApi }) => {
    const response = await blogApi.get(`${ENDPOINT}?size=100`);
    const { data } = await response.json();

    expect(data.length).toBeGreaterThan(0);
    expect(data.every((b: any) => b.post && b.post.length > 0)).toBe(true);
  });

  test('2.5 Content-Type is application/json', async ({ blogApi }) => {
    const response = await blogApi.get(ENDPOINT);

    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('2.5 envelope format matches inventory service contract', async ({ blogApi, inventoryApi }) => {
    const blogBody = await (await blogApi.get(ENDPOINT)).json();
    const inventoryBody = await (await inventoryApi.get('/v1/q91ts0d5hix47glh552o')).json();

    expect(Object.keys(blogBody).sort()).toEqual(Object.keys(inventoryBody).sort());
    expect(blogBody.code).toBe(inventoryBody.code);
    expect(blogBody.status).toBe(inventoryBody.status);
  });
});
