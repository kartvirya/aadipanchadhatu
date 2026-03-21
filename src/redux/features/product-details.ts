import { createSlice } from "@reduxjs/toolkit";
import { Product } from "@/types/product";

type InitialState = {
  value: Partial<Product> & { title?: string; price?: number; images?: any[]; imgs?: { thumbnails?: string[]; previews?: string[] }; id?: string | number };
};

const initialState: InitialState = {
  value: {
    title: "",
    price: 0,
    images: [],
    imgs: { thumbnails: [], previews: [] },
  },
};

export const productDetails = createSlice({
  name: "productDetails",
  initialState,
  reducers: {
    updateproductDetails: (_, action) => {
      return {
        value: {
          ...action.payload,
        },
      };
    },
  },
});

export const { updateproductDetails } = productDetails.actions;
export default productDetails.reducer;
