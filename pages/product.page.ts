import { Locator, Page, expect } from '@playwright/test';
import { parseAmount } from '../utils/price';

export class ProductPage {
  readonly title: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.locator('h2.name');
    this.price = page.locator('h3.price-container');
    this.addToCartButton = page.getByRole('link', { name: 'Add to cart' });
  }

  async expectLoaded(productName: string): Promise<void> {
    await expect(this.title, 'Product detail page should show the selected product').toHaveText(productName);
    await expect(this.addToCartButton).toBeVisible();
  }

  async getPrice(): Promise<number> {
    await expect(this.price, 'Product price should be rendered').toContainText('$');
    return parseAmount(await this.price.innerText());
  }

  /**
   * Adds the product to the cart and handles the native "Product added" alert.
   *
   * The dialog listener and the response listener are registered BEFORE the click,
   * otherwise Playwright would auto-dismiss the alert and we could not assert its message.
   * Returns the alert message so the caller can assert on it.
   */
  async addToCart(): Promise<string> {
    const dialogPromise = this.page.waitForEvent('dialog');
    const addToCartResponse = this.page.waitForResponse(
      (res) => res.url().endsWith('/addtocart') && res.request().method() === 'POST',
    );

    const click = this.addToCartButton.click();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    await click;

    const response = await addToCartResponse;
    expect(response.ok(), `POST /addtocart should succeed, got HTTP ${response.status()}`).toBeTruthy();
    return message;
  }
}
