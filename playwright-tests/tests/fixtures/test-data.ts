export const SERVICES = {
  bffBlog: {
    baseUrl: 'http://localhost:8081',
    contextPath: '/q824phylj42i77kdpvrq',
    booksEndpoint: '/v1/vqjc110wa0tel38k75lw',
  },
  bffInventory: {
    baseUrl: 'http://localhost:8082',
    contextPath: '/n86e5252c4bve2egkraw',
    booksEndpoint: '/v1/q91ts0d5hix47glh552o',
  },
  createOrderCommand: {
    baseUrl: 'http://localhost:8084',
    contextPath: '/wy6lr1lqj4fc6nqel99s',
    ordersEndpoint: '/v1/x1wwg6t2hdc5ukvejdf5',
  },
  frontend: {
    baseUrl: 'http://localhost:8083',
  },
  mongodb: {
    uri: 'mongodb://localhost:27017',
    database: 'demo-audit',
    collection: 'order-received-audit',
  },
} as const;

export const SEED_BOOKS = [
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0-7432-7356-5' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0-06-112008-4' },
];

export function buildOrderPayload(overrides: Partial<{
  bookId: string;
  userId: string;
  quantity: number;
  orderDate: string;
}> = {}) {
  return {
    bookId: crypto.randomUUID(),
    userId: crypto.randomUUID(),
    quantity: 1,
    orderDate: new Date().toISOString().split('T')[0],
    ...overrides,
  };
}
