export type User = {
  name: string;
  email: string;
  store: string;
  password: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
};

export type CartItem = {
  productId: string;
  qty: number;
};

export type TransactionItem = {
  name: string;
  price: number;
  qty: number;
};

export type Transaction = {
  id: string;
  items: TransactionItem[];
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  date: string;
};

export type StoreState = {
  users: User[];
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
};

export type StoreAction =
  | { type: "REGISTER"; user: User }
  | { type: "ADD_PRODUCT"; product: Product }
  | { type: "UPDATE_PRODUCT"; product: Product }
  | { type: "DELETE_PRODUCT"; id: string }
  | { type: "ADD_TO_CART"; productId: string }
  | { type: "SET_CART_QTY"; productId: string; qty: number }
  | { type: "REMOVE_FROM_CART"; productId: string }
  | { type: "CLEAR_CART" }
  | { type: "CHECKOUT"; transaction: Transaction };

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
