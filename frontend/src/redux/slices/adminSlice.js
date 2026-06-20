import { createSlice } from "@reduxjs/toolkit";

// NOTE: Backend does not have /api/admin/users endpoints.
// User management UI will show empty state until backend implements these.
const adminSlice = createSlice({
    name: "admin",
    initialState: {
        users: [],
        loading: false,
        error: null
    },
    reducers: {}
});

export const fetchUsers = () => ({ type: "admin/noop" });
export const addUser = () => ({ type: "admin/noop" });
export const updateUser = () => ({ type: "admin/noop" });
export const deleteUser = () => ({ type: "admin/noop" });

export default adminSlice.reducer;
