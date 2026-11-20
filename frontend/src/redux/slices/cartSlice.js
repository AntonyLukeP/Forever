import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;

const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
});

const loadCartFromStorage = () => {
    try {
        const storedCart = localStorage.getItem("cart");
        if (!storedCart) return { cartItems: [], cartTotalPrice: 0 };
        const parsed = JSON.parse(storedCart);
        // Guard: if the stored cart is in an old/unexpected format, discard it
        if (!parsed || !Array.isArray(parsed.cartItems)) {
            localStorage.removeItem("cart");
            return { cartItems: [], cartTotalPrice: 0 };
        }
        return parsed;
    } catch {
        localStorage.removeItem("cart");
        return { cartItems: [], cartTotalPrice: 0 };
    }
};

const saveCartToStorage = (cart) => {
    localStorage.setItem("cart", JSON.stringify(cart));
};

// GET /api/cart?guestId=  (authenticated users → backend reads token; guests → guestId param)
export const fetchCart = createAsyncThunk(
    "cart/fetchCart",
    async ({ guestId }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("userToken");
            const config = token
                ? { params: { guestId }, ...authHeader() }
                : { params: { guestId } };
            const response = await axios.get(`${BASE}/api/cart`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data);
        }
    }
);

// POST /api/cart
export const addToCart = createAsyncThunk("cart/addToCart",
    async ({ productId, quantity, size, color, guestId }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("userToken");
            const config = token ? authHeader() : {};
            const response = await axios.post(
                `${BASE}/api/cart`,
                { productId, quantity, size, color, guestId },
                config
            );
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data);
        }
    }
);

export const updateCartQuantity = createAsyncThunk(
    "cart/updateCartQuantity",
    async ({ productId, size, color, guestId, action }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("userToken");
            const config = token ? authHeader() : {};
            const response = await axios.put(
                `${BASE}/api/cart/quantity`,
                {
                    productId,
                    size,
                    color,
                    guestId,
                    action
                },
                config
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update cart quantity"
            );
        }
    }
);

// DELETE /api/cart?productId=&size=&color=&guestId=
export const removeFromCart = createAsyncThunk("cart/removeFromCart",
    async ({ productId, size, color, guestId }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("userToken");
            const config = {
                params: { size, color, guestId },
                ...(token ? authHeader() : {})
            };
            const response = await axios.delete(`${BASE}/api/cart/${productId}`, config);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data);
        }
    }
);

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        cart: loadCartFromStorage(),
        loading: false,
        error: null
    },
    reducers: {
        clearCart: (state) => {
            state.cart = { cartItems: [], cartTotalPrice: 0 };
            localStorage.removeItem("cart");
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchCart.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(fetchCart.fulfilled, (state, action) => {
            state.loading = false;
            state.cart = action.payload;
            saveCartToStorage(action.payload);
        })
        .addCase(fetchCart.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch cart";
        })
        .addCase(addToCart.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(addToCart.fulfilled, (state, action) => {
            state.loading = false;
            state.cart = action.payload;
            saveCartToStorage(action.payload);
        })
        .addCase(addToCart.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to add to cart";
        })
        .addCase(updateCartQuantity.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(updateCartQuantity.fulfilled, (state, action) => {
            state.loading = false;
            state.cart = action.payload;
            saveCartToStorage(action.payload);
        })
        .addCase(updateCartQuantity.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Failed to update quantity";
        })
        .addCase(removeFromCart.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(removeFromCart.fulfilled, (state, action) => {
            state.loading = false;
            state.cart = action.payload;
            saveCartToStorage(action.payload);
        })
        .addCase(removeFromCart.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to remove item";
        })
    }
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
