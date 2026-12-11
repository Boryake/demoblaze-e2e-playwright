export type Category = 'Phones' | 'Laptops' | 'Monitors';

export interface ProductRef {
  category: Category;
  name: string;
}

/** Product used by the purchase flow. Its price is read from the UI, not hardcoded. */
export const MACBOOK_AIR: ProductRef = { category: 'Laptops', name: 'MacBook air' };
