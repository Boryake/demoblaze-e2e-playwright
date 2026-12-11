import { test, expect } from '../fixtures';
import { MACBOOK_AIR } from '../test-data/products';

test.describe('Demoblaze - purchase flow', () => {
  test('a user can buy a product end to end and gets a matching receipt', async ({
    homePage,
    productPage,
    cartPage,
    orderModal,
    confirmationModal,
    buyer,
  }, testInfo) => {
    let productPrice = 0;

    await test.step('Open the home page and pick a product from a category', async () => {
      await homePage.open();
      await homePage.selectCategory(MACBOOK_AIR.category);
      await homePage.openProduct(MACBOOK_AIR.name);
      await productPage.expectLoaded(MACBOOK_AIR.name);
      productPrice = await productPage.getPrice();
    });

    await test.step('Add the product to the cart and accept the native alert', async () => {
      const alertMessage = await productPage.addToCart();
      expect(alertMessage, 'Native alert after adding to cart').toBe('Product added');
    });

    await test.step('Verify product, price and total in the cart', async () => {
      await homePage.openCart();
      await cartPage.expectLoaded();
      await cartPage.expectItem(MACBOOK_AIR.name, productPrice);
      await cartPage.expectTotal(productPrice);
    });

    await test.step('Place the order with the buyer data', async () => {
      await cartPage.placeOrder();
      await orderModal.expectOpen(productPrice);
      await orderModal.fill(buyer);
      await orderModal.purchase();
    });

    await test.step('Verify the purchase confirmation and its receipt', async () => {
      await confirmationModal.expectThankYou();
      const receipt = await confirmationModal.readReceipt();
      await confirmationModal.expectReceiptMatches(receipt, buyer, productPrice);

      // Make the order number visible in the report (and in the annotations of the test).
      testInfo.annotations.push({ type: 'order-id', description: receipt.id });
      await testInfo.attach('order-receipt', {
        body: JSON.stringify(receipt, null, 2),
        contentType: 'application/json',
      });
    });

    await test.step('Close the confirmation with OK', async () => {
      await confirmationModal.confirm();
    });
  });
});
