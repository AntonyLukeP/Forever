import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;
const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
});

export const fetchSavedAddresses = createAsyncThunk(
    "addresses/fetchSavedAddresses",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${BASE}/api/addresses`, authHeader());
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to fetch addresses");
        }
    }
);

export const addSavedAddress = createAsyncThunk(
    "addresses/addSavedAddress",
    async (addressData, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${BASE}/api/addresses`, addressData, authHeader());
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to save address");
        }
    }
);

export const deleteSavedAddress = createAsyncThunk(
    "addresses/deleteSavedAddress",
    async (addressId, { rejectWithValue }) => {
        try {
            await axios.delete(`${BASE}/api/addresses/${addressId}`, authHeader());
            return addressId;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to delete address");
        }
    }
);

const addressSlice = createSlice({
    name: "addresses",
    initialState: {
        addresses: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSavedAddresses.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSavedAddresses.fulfilled, (state, action) => {
                state.loading = false;
                state.addresses = action.payload;
            })
            .addCase(fetchSavedAddresses.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addSavedAddress.fulfilled, (state, action) => {
                state.addresses.unshift(action.payload);
            })
            .addCase(deleteSavedAddress.fulfilled, (state, action) => {
                state.addresses = state.addresses.filter((a) => a.id !== action.payload);
            });
    },
});

export default addressSlice.reducer;
