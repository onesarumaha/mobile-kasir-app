import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { uid, type CartItem, type Product, type StoreAction, type StoreState, type Transaction, type User } from "./types";

export const PRODUCT_CATEGORIES = [
  "Makanan",
  "Minuman",
  "Snack",
  "Sembako",
  "Perlengkapan",
];

const SEED_PRODUCTS: Product[] = [
  { id: uid(), name: "Indomie Goreng", price: 3500, stock: 120, category: "Makanan" },
  { id: uid(), name: "Teh Botol Sosro", price: 5000, stock: 80, category: "Minuman" },
  { id: uid(), name: "Aqua 600ml", price: 4000, stock: 90, category: "Minuman" },
  { id: uid(), name: "Kopi Kapal Api", price: 2500, stock: 60, category: "Minuman" },
  { id: uid(), name: "Chitato Sapi Panggang", price: 12500, stock: 45, category: "Snack" },
  { id: uid(), name: "Taro Snack 90g", price: 11500, stock: 50, category: "Snack" },
  { id: uid(), name: "Roti Tawar", price: 18000, stock: 30, category: "Makanan" },
  { id: uid(), name: "Beras Premium 5kg", price: 72000, stock: 25, category: "Sembako" },
  { id: uid(), name: "Gula Pasir 1kg", price: 17500, stock: 40, category: "Sembako" },
  { id: uid(), name: "Minyak Goreng 1L", price: 19000, stock: 35, category: "Sembako" },
  { id: uid(), name: "Telur Ayam 1kg", price: 30000, stock: 28, category: "Sembako" },
  { id: uid(), name: "Sabun Lifebuoy", price: 5500, stock: 70, category: "Perlengkapan" },
  { id: uid(), name: "Odol Pepsodent", price: 9500, stock: 55, category: "Perlengkapan" },
];

const initialState: StoreState = {
  users: [],
  products: SEED_PRODUCTS,
  cart: [],
  transactions: [],
};

function reducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case "REGISTER":
      return { ...state, users: [...state.users, action.user] };
    case "ADD_PRODUCT":
      return { ...state, products: [...state.products, action.product] };
    case "UPDATE_PRODUCT":
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.product.id ? action.product : p
        ),
      };
    case "DELETE_PRODUCT":
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.id),
        cart: state.cart.filter((c) => c.productId !== action.id),
      };
    case "ADD_TO_CART": {
      const existing = state.cart.find((c) => c.productId === action.productId);
      const product = state.products.find((p) => p.id === action.productId);
      if (!product) return state;
      const currentQty = existing?.qty ?? 0;
      if (currentQty >= product.stock) return state;
      const cart = existing
        ? state.cart.map((c) =>
            c.productId === action.productId ? { ...c, qty: c.qty + 1 } : c
          )
        : [...state.cart, { productId: action.productId, qty: 1 }];
      return { ...state, cart };
    }
    case "SET_CART_QTY": {
      if (action.qty <= 0) {
        return {
          ...state,
          cart: state.cart.filter((c) => c.productId !== action.productId),
        };
      }
      const product = state.products.find((p) => p.id === action.productId);
      const qty = Math.min(action.qty, product?.stock ?? action.qty);
      return {
        ...state,
        cart: state.cart.map((c) =>
          c.productId === action.productId ? { ...c, qty } : c
        ),
      };
    }
    case "REMOVE_FROM_CART":
      return {
        ...state,
        cart: state.cart.filter((c) => c.productId !== action.productId),
      };
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "CHECKOUT":
      return {
        ...state,
        transactions: [action.transaction, ...state.transactions],
        cart: [],
        products: state.products.map((p) => {
          const line = action.transaction.items.find((i) => i.name === p.name);
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
        }),
      };
    default:
      return state;
  }
}

type StoreContextValue = StoreState & {
  registerUser: (data: User) => void;
  addProduct: (data: Omit<Product, "id">) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (productId: string) => void;
  setCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  checkout: (transaction: Omit<Transaction, "id" | "date">) => void;
  cartItems: (CartItem & { product: Product })[];
  cartTotal: number;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo<StoreContextValue>(() => {
    const cartItems = state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((i): i is CartItem & { product: Product } => i !== null);

    const cartTotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0
    );

    return {
      ...state,
      cartItems,
      cartTotal,
      registerUser: (user) => dispatch({ type: "REGISTER", user }),
      addProduct: (data) =>
        dispatch({ type: "ADD_PRODUCT", product: { ...data, id: uid() } }),
      updateProduct: (product) =>
        dispatch({ type: "UPDATE_PRODUCT", product }),
      deleteProduct: (id) => dispatch({ type: "DELETE_PRODUCT", id }),
      addToCart: (productId) =>
        dispatch({ type: "ADD_TO_CART", productId }),
      setCartQty: (productId, qty) =>
        dispatch({ type: "SET_CART_QTY", productId, qty }),
      removeFromCart: (productId) =>
        dispatch({ type: "REMOVE_FROM_CART", productId }),
      checkout: (data) =>
        dispatch({
          type: "CHECKOUT",
          transaction: { ...data, id: uid(), date: new Date().toISOString() },
        }),
    };
  }, [state]);

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
