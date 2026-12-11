import { Locator, Page, expect } from '@playwright/test';
import { Buyer } from '../../test-data/buyer.builder';

export interface Receipt {
  id: string;
  amount: number;
  cardNumber: string;
  name: string;
  date: string;
}

/** SweetAlert shown after a successful purchase ("Thank you for your purchase!"). */
export class ConfirmationModal {
  readonly root: Locator;
  readonly heading: Locator;
  readonly details: Locator;
  readonly okButton: Locator;

  constructor(page: Page) {
    this.root = page.locator('.sweet-alert.visible');
    this.heading = this.root.getByRole('heading', { name: 'Thank you for your purchase!' });
    this.details = this.root.locator('p.lead');
    this.okButton = this.root.getByRole('button', { name: 'OK' });
  }

  async expectThankYou(): Promise<void> {
    await expect(this.heading, 'Purchase confirmation heading should be displayed').toBeVisible();
  }

  /** Reads the receipt ("Id: ..<br>Amount: .. USD<br>...") into a typed object. */
  async readReceipt(): Promise<Receipt> {
    await expect(this.details, 'Receipt details should be displayed').toContainText('Amount:');
    const lines = (await this.details.innerText()).split('\n').map((l) => l.trim()).filter(Boolean);
    const get = (label: string): string => {
      const line = lines.find((l) => l.startsWith(`${label}:`));
      if (!line) throw new Error(`Receipt line "${label}" not found. Receipt was:\n${lines.join('\n')}`);
      return line.slice(label.length + 1).trim();
    };
    return {
      id: get('Id'),
      amount: parseInt(get('Amount'), 10),
      cardNumber: get('Card Number'),
      name: get('Name'),
      date: get('Date'),
    };
  }

  async expectReceiptMatches(receipt: Receipt, buyer: Buyer, expectedAmount: number): Promise<void> {
    expect(receipt.id, 'Receipt should include an order id').toMatch(/^\d+$/);
    expect(receipt.amount, 'Receipt amount should equal the cart total').toBe(expectedAmount);
    expect(receipt.name, 'Receipt name should match the buyer name').toBe(buyer.name);
    expect(receipt.cardNumber, 'Receipt card number should match the card entered').toBe(buyer.creditCard);
  }

  async confirm(): Promise<void> {
    await this.okButton.click();
    await expect(this.root, 'Confirmation modal should close after OK').toBeHidden();
  }
}
