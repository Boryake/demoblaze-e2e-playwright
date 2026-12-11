import { Locator, Page, expect } from '@playwright/test';
import { Buyer } from '../../test-data/buyer.builder';

/** "Place order" modal opened from the cart page. */
export class OrderModal {
  readonly root: Locator;
  readonly totalLabel: Locator;
  readonly purchaseButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByRole('dialog', { name: 'Place order' });
    this.totalLabel = this.root.locator('#totalm');
    this.purchaseButton = this.root.getByRole('button', { name: 'Purchase' });
  }

  private field(id: 'name' | 'country' | 'city' | 'card' | 'month' | 'year'): Locator {
    // The form labels are not uniquely associated with their inputs
    // (two labels point to #name), so the stable ids are the reliable hook here.
    return this.root.locator(`#${id}`);
  }

  async expectOpen(expectedTotal: number): Promise<void> {
    await expect(this.root, 'Order modal should be visible').toBeVisible();
    await expect(this.totalLabel, 'Total shown in the order modal should match the cart').toHaveText(
      `Total: ${expectedTotal}`,
    );
  }

  async fill(buyer: Buyer): Promise<void> {
    await this.field('name').fill(buyer.name);
    await this.field('country').fill(buyer.country);
    await this.field('city').fill(buyer.city);
    await this.field('card').fill(buyer.creditCard);
    await this.field('month').fill(buyer.month);
    await this.field('year').fill(buyer.year);
  }

  async purchase(): Promise<void> {
    const purchased = this.page.waitForResponse(
      (res) => res.url().endsWith('/deletecart') && res.request().method() === 'POST',
    );
    await this.purchaseButton.click();
    await purchased;
  }
}
