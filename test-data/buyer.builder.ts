export interface Buyer {
  name: string;
  country: string;
  city: string;
  creditCard: string;
  month: string;
  year: string;
}

/**
 * Builder for the purchase form data.
 * Sensible defaults + fluent overrides, so the spec never hardcodes buyer data.
 */
export class BuyerBuilder {
  private buyer: Buyer = {
    name: 'Facundo Pasqua',
    country: 'Argentina',
    city: 'Buenos Aires',
    // Well-known test card number (Visa); the demo site does not validate it.
    creditCard: '4111111111111111',
    month: '12',
    // Always a future year so the data never "expires".
    year: String(new Date().getFullYear() + 3),
  };

  withName(name: string): this {
    this.buyer.name = name;
    return this;
  }

  withCountry(country: string): this {
    this.buyer.country = country;
    return this;
  }

  withCity(city: string): this {
    this.buyer.city = city;
    return this;
  }

  withCreditCard(creditCard: string): this {
    this.buyer.creditCard = creditCard;
    return this;
  }

  withExpiry(month: string, year: string): this {
    this.buyer.month = month;
    this.buyer.year = year;
    return this;
  }

  build(): Buyer {
    return { ...this.buyer };
  }
}

export const aBuyer = (): BuyerBuilder => new BuyerBuilder();
