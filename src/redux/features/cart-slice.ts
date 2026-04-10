import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

type InitialState = {
  items: CartItem[];
};

type CartItem = {
  id: string | number;
  title: string;
  price: number;
  discountedPrice?: number;
  quantity: number;
  slug?: string;
  /** When true, cart can qualify for free shipping (all lines must be free). */
  freeShipping?: boolean;
  variantId?: string | null;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
  images?: {
    id: string;
    imageUrl: string;
  }[];
};

const initialState: InitialState = {
  items: [],
};

export const cart = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItemToCart: (state, action: PayloadAction<CartItem>) => {
      const {
        id,
        title,
        price,
        quantity,
        discountedPrice,
        imgs,
        images,
        slug,
        variantId,
        freeShipping,
      } = action.payload;
      const key = `${id}::${variantId ?? ""}`;
      const existingItem = state.items.find(
        (item) => `${item.id}::${item.variantId ?? ""}` === key
      );

      if (existingItem) {
        existingItem.quantity += quantity;
        if (freeShipping !== undefined) {
          existingItem.freeShipping = freeShipping;
        }
      } else {
        state.items.push({
          id,
          title,
          price,
          quantity,
          discountedPrice,
          imgs,
          images,
          slug,
          variantId: variantId ?? null,
          ...(freeShipping !== undefined ? { freeShipping } : {}),
        });
      }
    },
    replaceCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    removeItemFromCart: (
      state,
      action: PayloadAction<{ id: string | number; variantId?: string | null }>
    ) => {
      const { id, variantId } = action.payload;
      const key = `${id}::${variantId ?? ""}`;
      state.items = state.items.filter(
        (item) => `${item.id}::${item.variantId ?? ""}` !== key
      );
    },
    updateCartItemQuantity: (
      state,
      action: PayloadAction<{
        id: string | number;
        variantId?: string | null;
        quantity: number;
      }>
    ) => {
      const { id, quantity, variantId } = action.payload;
      const key = `${id}::${variantId ?? ""}`;
      const existingItem = state.items.find(
        (item) => `${item.id}::${item.variantId ?? ""}` === key
      );

      if (existingItem) {
        existingItem.quantity = quantity;
      }
    },

    removeAllItemsFromCart: (state) => {
      state.items = [];
    },
  },
});

export const selectCartItems = (state: RootState) => state.cartReducer.items;

export const selectTotalPrice = createSelector([selectCartItems], (items) => {
  return items.reduce((total, item) => {
    const price = Number(item.discountedPrice || item.price);
    return total + price * item.quantity;
  }, 0);
});

export const {
  addItemToCart,
  replaceCartItems,
  removeItemFromCart,
  updateCartItemQuantity,
  removeAllItemsFromCart,
} = cart.actions;
export default cart.reducer;
