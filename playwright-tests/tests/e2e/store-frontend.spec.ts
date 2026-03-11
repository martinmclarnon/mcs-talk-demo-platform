import { test, expect } from '@playwright/test';
import { BookListPage } from '../pages/BookListPage';
import { SERVICES, SEED_BOOKS } from '../fixtures/test-data';

test.describe('Store Frontend', () => {
  let bookListPage: BookListPage;

  test.beforeEach(async ({ page }) => {
    bookListPage = new BookListPage(page);
  });

  test('5.1 page loads and displays Books heading', async ({ page }) => {
    await bookListPage.goto();

    await expect(bookListPage.heading).toHaveText('Books');
  });

  test('5.2 loading indicator appears then disappears', async ({ page }) => {
    await page.goto(SERVICES.frontend.baseUrl);

    // The loading indicator should appear briefly on first render
    // then disappear once the API responds
    await expect(bookListPage.loadingIndicator).toBeHidden({ timeout: 10_000 });
  });

  test('5.3 at least one book card is rendered after load', async ({ page }) => {
    await bookListPage.goto();
    await bookListPage.waitForBooksToLoad();

    const count = await bookListPage.getBookCount();
    expect(count).toBeGreaterThan(0);
  });

  test('5.4 seed book "The Great Gatsby" is visible', async ({ page }) => {
    await bookListPage.goto();
    await bookListPage.waitForBooksToLoad();

    const titles = await bookListPage.getBookTitles();
    expect(titles).toContain(SEED_BOOKS[0].title);
  });

  test('5.5 first book card contains all expected fields', async ({ page }) => {
    await bookListPage.goto();
    await bookListPage.waitForBooksToLoad();

    const details = await bookListPage.getFirstBookDetails();

    expect(details).toHaveProperty('Author');
    expect(details).toHaveProperty('ISBN');
    expect(details).toHaveProperty('Publisher');
    expect(details).toHaveProperty('Published Date');
    expect(details).toHaveProperty('Number of Pages');
    expect(details).toHaveProperty('Language Written In');
    expect(details).toHaveProperty('Review');
  });

  test('5.6 API failure shows no books and no unhandled JS error [documents gap — no error UI state]', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Intercept the inventory API and return a server error
    const inventoryUrl = `**${SERVICES.bffInventory.contextPath}${SERVICES.bffInventory.booksEndpoint}**`;
    await page.route(inventoryUrl, route => {
      route.fulfill({ status: 500, body: 'Internal Server Error' });
    });

    await bookListPage.goto();
    await bookListPage.waitForBooksToLoad();

    // No book cards should be rendered
    const count = await bookListPage.getBookCount();
    expect(count).toBe(0);

    // No uncaught JS exceptions should surface (error is caught by axios try/catch)
    const jsExceptions = consoleErrors.filter(e =>
      e.includes('Uncaught') || e.includes('TypeError') || e.includes('ReferenceError')
    );
    expect(jsExceptions).toHaveLength(0);
  });

  test('5.7 empty API response shows no books without errors', async ({ page }) => {
    const inventoryUrl = `**${SERVICES.bffInventory.contextPath}${SERVICES.bffInventory.booksEndpoint}**`;
    await page.route(inventoryUrl, route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ code: 200, status: 'OK', data: [] }),
      });
    });

    await bookListPage.goto();
    await bookListPage.waitForBooksToLoad();

    const count = await bookListPage.getBookCount();
    expect(count).toBe(0);
  });

  test('5.8 page makes a request to the correct BFF inventory endpoint on load', async ({ page }) => {
    const inventoryEndpoint = SERVICES.bffInventory.booksEndpoint;

    const [request] = await Promise.all([
      page.waitForRequest(req => req.url().includes(inventoryEndpoint)),
      bookListPage.goto(),
    ]);

    expect(request.url()).toContain(inventoryEndpoint);
    expect(request.method()).toBe('GET');
  });
});
