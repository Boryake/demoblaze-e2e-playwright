import { Locator, Page, expect } from '@playwright/test';
import { Category } from '../test-data/products';

export class HomePage {
  readonly cartLink: Locator;
  readonly productCards: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.getByRole('link', { name: 'Cart', exact: true });
    this.productCards = page.locator('#tbodyid .card');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    // The catalogue is rendered client-side from api.demoblaze.com/entries.
    await expect(this.productCards.first(), 'Home catalogue should render product cards').toBeVisible();
  }

  /** Filters the catalogue by category and waits for the filter request instead of sleeping. */
  async selectCategory(category: Category): Promise<void> {
    const filtered = this.page.waitForResponse(
      (res) => res.url().endsWith('/bycat') && res.request().method() === 'POST',
    );
    await this.page.getByRole('link', { name: category, exact: true }).click();
    await filtered;
  }

  productLink(productName: string): Locator {
    return this.page.locator('#tbodyid').getByRole('link', { name: productName, exact: true });
  }

  async openProduct(productName: string): Promise<void> {
    const link = this.productLink(productName);
    await expect(link, `Product "${productName}" should be listed in the selected category`).toBeVisible();
    await link.click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
