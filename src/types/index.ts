/** Credentials used to log in. */
export interface UserCredentials {
  username: string;
  password: string;
}

/** A product as shown in the catalog. */
export interface Product {
  name: string;
  price: number;
}

/** Data entered on the "Checkout: Your Information" step. */
export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Price summary shown on the "Checkout: Overview" step. */
export interface OrderSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

/** Values of the sort <select> on the inventory page. */
export enum SortOption {
  NameAsc = 'az',
  NameDesc = 'za',
  PriceAsc = 'lohi',
  PriceDesc = 'hilo',
}
