import { request } from '@playwright/test';
import { SERVICES } from './fixtures/test-data';

async function checkService(name: string, url: string): Promise<void> {
  const ctx = await request.newContext();
  try {
    const response = await ctx.get(url, { timeout: 5_000 });
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`${name} returned unexpected status ${response.status()}`);
    }
    console.log(`✓ ${name} is reachable`);
  } catch (err: any) {
    if (err.message?.includes('ECONNREFUSED') || err.message?.includes('connect')) {
      throw new Error(
        `\n\n❌ ${name} is not reachable at ${url}.\n` +
        `   Make sure the Tilt stack is running: tilt up --stream\n`
      );
    }
    throw err;
  } finally {
    await ctx.dispose();
  }
}

export default async function globalSetup() {
  const blogUrl = `${SERVICES.bffBlog.baseUrl}${SERVICES.bffBlog.contextPath}${SERVICES.bffBlog.booksEndpoint}`;
  const inventoryUrl = `${SERVICES.bffInventory.baseUrl}${SERVICES.bffInventory.contextPath}${SERVICES.bffInventory.booksEndpoint}`;
  const commandUrl = `${SERVICES.createOrderCommand.baseUrl}${SERVICES.createOrderCommand.contextPath}${SERVICES.createOrderCommand.ordersEndpoint}`;

  await Promise.all([
    checkService('BFF Blog', blogUrl),
    checkService('BFF Inventory', inventoryUrl),
    checkService('Create Order Command (POST-only, 405 expected)', commandUrl),
  ]);
}
