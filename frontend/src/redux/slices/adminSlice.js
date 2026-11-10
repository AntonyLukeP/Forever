import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;

const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` }
});

// ── Thunks ────────────────────────────────────────────────────────────────────

/** GET /api/admin/users */
export const fetchUsers = createAsyncThunk(
    "admin/fetchUsers",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${BASE}/api/admin/users`, authHeader());
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
        }
    }
);

/** POST /api/admin/users  — { name, email, password, role } */
export const addUser = createAsyncThunk(
    "admin/addUser",
    async (userData, { rejectWithValue }) => {
        try {
            const res = await axios.post(`${BASE}/api/admin/users`, userData, authHeader());
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to create user");
        }
    }
);

/** PUT /api/admin/users/{id}/role  — { role: "ADMIN" | "CUSTOMER" } */
export const updateUser = createAsyncThunk(
    "admin/updateUser",
    async ({ id, role }, { rejectWithValue }) => {
        try {
            const res = await axios.put(
                `${BASE}/api/admin/users/${id}/role`,
                { role },
                authHeader()
            );
            return res.data;         // updated UserResponse
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to update user");
        }
    }
);

/** DELETE /api/admin/users/{id} */
export const deleteUser = createAsyncThunk(
    "admin/deleteUser",
    async (userId, { rejectWithValue }) => {
        try {
            await axios.delete(`${BASE}/api/admin/users/${userId}`, authHeader());
            return userId;           // return id so reducer can remove it
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || "Failed to delete user");
        }
    }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const adminSlice = createSlice({
    name: "admin",
    initialState: {
        users: [],
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // fetchUsers
            .addCase(fetchUsers.pending,   (state) => { state.loading = true;  state.error = null; })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.users = action.payload;
            })
            .addCase(fetchUsers.rejected,  (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // addUser
            .addCase(addUser.pending,   (state) => { state.loading = true;  state.error = null; })
            .addCase(addUser.fulfilled, (state, action) => {
                state.loading = false;
                state.users.push(action.payload);
            })
            .addCase(addUser.rejected,  (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // updateUser (role change)
            .addCase(updateUser.pending,   (state) => { state.loading = true;  state.error = null; })
            .addCase(updateUser.fulfilled, (state, action) => {
                state.loading = false;
                const idx = state.users.findIndex(u => u.id === action.payload.id);
                if (idx !== -1) state.users[idx] = action.payload;
            })
            .addCase(updateUser.rejected,  (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // deleteUser
            .addCase(deleteUser.pending,   (state) => { state.loading = true;  state.error = null; })
            .addCase(deleteUser.fulfilled, (state, action) => {
                state.loading = false;
                state.users = state.users.filter(u => u.id !== action.payload);
            })
            .addCase(deleteUser.rejected,  (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default adminSlice.reducer;
