import { createSlice , createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
import { isTokenExpired } from "../../utils/jwt";

const storedToken = localStorage.getItem("userToken");
let userFromStorage = null;
if (storedToken && !isTokenExpired(storedToken)) {
    try {
        const rawUser = localStorage.getItem("userInfo");
        userFromStorage = rawUser ? JSON.parse(rawUser) : null;
    } catch {
        userFromStorage = null;
    }
} else {
    localStorage.removeItem("userInfo");
    localStorage.removeItem("userToken");
}

const initialGuestId = localStorage.getItem("guestId") || `guest_${new Date().getTime()}`;
localStorage.setItem("guestId",
initialGuestId)

const initialState = {
    user : userFromStorage,
    guestId : initialGuestId,
    loading : false,
    error : null,
};

export const loginUser = createAsyncThunk("auth/loginUser",
    async(userData, { rejectWithValue }) => {
        try{
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/users/login`,
                userData
            );
            // Backend returns AuthResponse directly (id, name, email, role, token)
            const { token, ...user } = response.data;
            localStorage.setItem("userInfo", JSON.stringify(user));
            localStorage.setItem("userToken", token);
            return user;
        }catch(err)
        {
            return rejectWithValue(err.response.data);
    }
}
)

export const registerUser = createAsyncThunk("auth/registerUser",
    async(userData, { rejectWithValue }) => {
        try{
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/users/register`,
                userData
            );
            const { token, ...user } = response.data;
            localStorage.setItem("userInfo", JSON.stringify(user));
            localStorage.setItem("userToken", token);
            return user;
        }catch(err)
        {
            return rejectWithValue(err.response.data);
    }
}
)

const authSlice = createSlice({
    name : "auth",
    initialState,
    reducers : {
        logout: ( state ) => {
            state.user = null;
            state.guestId = `guest_${new Date().getTime()}`;
            localStorage.removeItem("userInfo");
            localStorage.removeItem("userToken")
            localStorage.setItem("guestId", state.guestId);
        },
        generateNewGuestId: (state)=>{
            state.guestId = `guest_${new Date().getTime()}`;
            localStorage.setItem("guestId", state.guestId);
        },
        setUser: (state, action) => {
            state.user = action.payload;
            state.loading = false;
            state.error = null;
        }
    },
    extraReducers : (builder)=>{
        builder.addCase( loginUser.pending , (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase( loginUser.fulfilled , (state, action) => {
            state.loading = false;
            state.user = action.payload;
            state.error = null;
        })
        .addCase( loginUser.rejected , (state, action) => {
            state.loading = false;
            state.error = action.payload.message;
        })
        .addCase( registerUser.pending , (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase( registerUser.fulfilled , (state, action) => {
            state.loading = false;
            state.user = action.payload;
        })
        .addCase( registerUser.rejected , (state, action) => {
            state.loading = false;
            state.error = action.payload.message;
        })


    }
})

export const { logout, generateNewGuestId, setUser } = authSlice.actions;
export default authSlice.reducer;