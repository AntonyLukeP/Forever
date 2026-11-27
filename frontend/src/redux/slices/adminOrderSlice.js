import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;
const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
});

// GET /api/admin/orders
export const fetchAllOrders = createAsyncThunk(
    "adminOrders/fetchAllOrders",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${BASE}/api/admin/orders`, authHeader());
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to fetch orders");
        }
    }
);

// GET /api/admin/orders/{orderId}
export const fetchAdminOrderDetails = createAsyncThunk(
    "adminOrders/fetchAdminOrderDetails",
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${BASE}/api/admin/orders/${orderId}`, authHeader());
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to fetch order details");
        }
    }
);

// PUT /api/admin/orders/{orderId}?status=  (backend uses @RequestParam)
export const updateOrderStatus = createAsyncThunk(
    "adminOrders/updateOrderStatus",
    async ({ id, status }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `${BASE}/api/admin/orders/${id}?status=${status}`,
                {},
                authHeader()
            );
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to update order");
        }
    }
);

const adminOrderSlice = createSlice({
    name: "adminOrders",
    initialState: {
        orders: [],
        orderDetails: null,
        totalOrders: 0,
        totalSales: 0,
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchAllOrders.pending, (state) => { state.loading = true; state.error = null; })
        .addCase(fetchAllOrders.fulfilled, (state, action) => {
            state.loading = false;
            state.orders = action.payload;
            state.totalOrders = action.payload.length;
            state.totalSales = action.payload.reduce((sum, order) =>
                sum + (order.totalPrice || 0), 0);
        })
        .addCase(fetchAllOrders.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })
        .addCase(fetchAdminOrderDetails.pending, (state) => {
            state.loading = true;
            state.error = null;
            state.orderDetails = null;
        })
        .addCase(fetchAdminOrderDetails.fulfilled, (state, action) => {
            state.loading = false;
            state.orderDetails = action.payload;
        })
        .addCase(fetchAdminOrderDetails.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })
        .addCase(updateOrderStatus.fulfilled, (state, action) => {
            const updated = action.payload;
            const idx = state.orders.findIndex(o => o.orderId === updated.orderId);
            if (idx !== -1) state.orders[idx] = updated;
            if (state.orderDetails?.orderId === updated.orderId) {
                state.orderDetails = updated;
            }
        })
    }
});

export default adminOrderSlice.reducer;
