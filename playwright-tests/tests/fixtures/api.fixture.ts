import { test as base, APIRequestContext, request } from '@playwright/test';
import { SERVICES } from './test-data';

type ApiFixtures = {
  blogApi: APIRequestContext;
  inventoryApi: APIRequestContext;
  orderCommandApi: APIRequestContext;
};

export const test = base.extend<ApiFixtures>({
  blogApi: async ({}, use) => {
    const ctx = await request.newContext({
      baseURL: `${SERVICES.bffBlog.baseUrl}${SERVICES.bffBlog.contextPath}`,
    });
    await use(ctx);
    await ctx.dispose();
  },

  inventoryApi: async ({}, use) => {
    const ctx = await request.newContext({
      baseURL: `${SERVICES.bffInventory.baseUrl}${SERVICES.bffInventory.contextPath}`,
    });
    await use(ctx);
    await ctx.dispose();
  },

  orderCommandApi: async ({}, use) => {
    const ctx = await request.newContext({
      baseURL: `${SERVICES.createOrderCommand.baseUrl}${SERVICES.createOrderCommand.contextPath}`,
    });
    await use(ctx);
    await ctx.dispose();
  },
});

export { expect } from '@playwright/test';
