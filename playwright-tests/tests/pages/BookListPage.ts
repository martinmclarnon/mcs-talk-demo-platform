import { Page, Locator, expect } from '@playwright/test';

export class BookListPage {
  readonly heading: Locator;
  readonly loadingIndicator: Locator;
  readonly bookCards: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.locator('h1');
    this.loadingIndicator = page.locator('text=Loading...');
    this.bookCards = page.locator('.book');
  }

  async goto() {
    await this.page.goto('http://localhost:8083');
  }

  async waitForBooksToLoad() {
    await this.loadingIndicator.waitFor({ state: 'hidden', timeout: 10_000 });
  }

  async getBookTitles(): Promise<string[]> {
    return this.bookCards.locator('h2').allTextContents();
  }

  async getBookCount(): Promise<number> {
    return this.bookCards.count();
  }

  async getFirstBookDetails(): Promise<Record<string, string>> {
    const card = this.bookCards.first();
    const paragraphs = card.locator('p');
    const details: Record<string, string> = {};
    const count = await paragraphs.count();
    for (let i = 0; i < count; i++) {
      const text = await paragraphs.nth(i).textContent() ?? '';
      const [label, ...rest] = text.split(':');
      details[label.trim()] = rest.join(':').trim();
    }
    return details;
  }
}
