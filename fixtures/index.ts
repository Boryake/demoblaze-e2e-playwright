import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';
import { OrderModal } from '../pages/components/order-modal.component';
import { ConfirmationModal } from '../pages/components/confirmation-modal.component';
import { Buyer, aBuyer } from '../test-data/buyer.builder';

interface Fixtures {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  orderModal: OrderModal;
  confirmationModal: ConfirmationModal;
  buyer: Buyer;
}

/** Test with page objects and test data injected as fixtures. */
export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  orderModal: async ({ page }, use) => use(new OrderModal(page)),
  confirmationModal: async ({ page }, use) => use(new ConfirmationModal(page)),
  buyer: async ({}, use) => use(aBuyer().build()),
});

export { expect };
