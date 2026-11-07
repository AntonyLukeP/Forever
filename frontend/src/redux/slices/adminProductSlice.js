import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;
const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
});

// GET /api/products — fetch all for admin (high limit, no pagination UI needed)

export const fetchAdminProducts = createAsyncThunk(
    "adminProducts/fetchAdminProducts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${BASE}/api/products?page=0&limit=1000`, authHeader());
            const data = response.data;
            // Backend returns ProductPageResponseDto { products: [...], ... }
            // Guard against old plain-array responses too
            return Array.isArray(data) ? data : (Array.isArray(data?.products) ? data.products : []);
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to fetch products"
            );
        }
    }
);


// POST /api/products
export const createProduct = createAsyncThunk(
    "adminProducts/createProduct",
    async (productData, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${BASE}/api/products`, productData, authHeader());
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to create product");
        }
    }
);

const adminProductSlice = createSlice({
    name: "adminProducts",
    initialState: { products: [], loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchAdminProducts.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(fetchAdminProducts.fulfilled, (state, action) => {
            state.loading = false;
            state.products = action.payload;
        })
        .addCase(fetchAdminProducts.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })
        .addCase(createProduct.fulfilled, (state, action) => {
            state.products.push(action.payload);
        })
    }
});

export default adminProductSlice.reducer;
