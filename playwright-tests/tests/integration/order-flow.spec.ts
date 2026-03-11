import { test, expect } from '@playwright/test';
import { MongoClient, Collection } from 'mongodb';
import { SERVICES, buildOrderPayload } from '../fixtures/test-data';

const ORDER_URL =
  `${SERVICES.createOrderCommand.baseUrl}${SERVICES.createOrderCommand.contextPath}${SERVICES.createOrderCommand.ordersEndpoint}`;

type AuditDocument = {
  _id: string;
  rawPayload: {
    bookId: string;
    userId: string;
    quantity: number;
    orderDate: string;
  };
};

/**
 * Polls MongoDB until a document matching the predicate appears, or the timeout elapses.
 */
async function pollForDocument(
  collection: Collection,
  predicate: object,
  timeoutMs = 8_000,
  intervalMs = 500
): Promise<AuditDocument | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const doc = await collection.findOne(predicate);
    if (doc) return doc as unknown as AuditDocument;
    await new Promise(r => setTimeout(r, intervalMs));
  }
  return null;
}

test.describe('Order Flow Integration', () => {
  let mongo: MongoClient;
  let auditCollection: Collection;
  const insertedIds: string[] = [];

  test.beforeAll(async () => {
    mongo = await MongoClient.connect(SERVICES.mongodb.uri);
    auditCollection = mongo.db(SERVICES.mongodb.database).collection(SERVICES.mongodb.collection);
  });

  test.afterAll(async () => {
    // Clean up any documents inserted during this test run
    if (insertedIds.length > 0) {
      await auditCollection.deleteMany({ _id: { $in: insertedIds as any[] } });
    }
    await mongo.close();
  });

  test('4.1 order placed appears in the audit log', async ({ request }) => {
    const payload = buildOrderPayload();

    const postResponse = await request.post(ORDER_URL, { data: payload });
    expect(postResponse.status()).toBe(200);

    const doc = await pollForDocument(auditCollection, {
      'rawPayload.bookId': payload.bookId,
      'rawPayload.userId': payload.userId,
    });

    expect(doc).not.toBeNull();
    expect(doc!.rawPayload.bookId).toBe(payload.bookId);
    expect(doc!.rawPayload.userId).toBe(payload.userId);

    if (doc!._id) insertedIds.push(doc!._id);
  });

  test('4.2 three distinct orders produce three distinct audit records', async ({ request }) => {
    const payloads = Array.from({ length: 3 }, () => buildOrderPayload());

    await Promise.all(
      payloads.map(p => request.post(ORDER_URL, { data: p }))
    );

    for (const payload of payloads) {
      const doc = await pollForDocument(auditCollection, {
        'rawPayload.bookId': payload.bookId,
      });
      expect(doc).not.toBeNull();
      if (doc!._id) insertedIds.push(doc!._id);
    }
  });

  test('4.3 audit record contains all four payload fields', async ({ request }) => {
    const payload = buildOrderPayload({
      bookId: crypto.randomUUID(),
      userId: crypto.randomUUID(),
      quantity: 3,
      orderDate: '2024-11-01',
    });

    const postResponse = await request.post(ORDER_URL, { data: payload });
    expect(postResponse.status()).toBe(200);

    const doc = await pollForDocument(auditCollection, {
      'rawPayload.bookId': payload.bookId,
    });

    expect(doc).not.toBeNull();
    expect(doc!.rawPayload).toMatchObject({
      bookId: payload.bookId,
      userId: payload.userId,
      quantity: payload.quantity,
      orderDate: payload.orderDate,
    });

    if (doc!._id) insertedIds.push(doc!._id);
  });
});
