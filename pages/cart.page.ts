import { Locator, Page, expect } from '@playwright/test';
import { parseAmount } from '../utils/price';

export class CartPage {
  readonly rows: Locator;
  readonly total: Locator;
  readonly placeOrderButton: Locator;

  constructor(private readonly page: Page) {
    // The cart body shares the "tbodyid" id with the home catalogue, so scope it to the table.
    this.rows = page.locator('table tbody#tbodyid tr');
    this.total = page.locator('#totalp');
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page, 'Should be on the cart page').toHaveURL(/cart\.html/);
    // Rows are loaded asynchronously from /viewcart; web-first assertions wait for them.
    await expect(this.rows.first(), 'Cart should contain at least one item').toBeVisible();
  }

  rowFor(productName: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: productName, exact: true }) });
  }

  async expectItem(productName: string, expectedPrice: number): Promise<void> {
    const row = this.rowFor(productName);
    await expect(row, `Cart should contain "${productName}" exactly once`).toHaveCount(1);
    await expect(
      row.getByRole('cell').nth(2),
      `Price of "${productName}" in the cart should match the product page`,
    ).toHaveText(String(expectedPrice));
  }

  async expectTotal(expectedTotal: number): Promise<void> {
    await expect(this.total, 'Cart total should equal the sum of the items').toHaveText(String(expectedTotal));
  }

  async getTotal(): Promise<number> {
    return parseAmount(await this.total.innerText());
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
