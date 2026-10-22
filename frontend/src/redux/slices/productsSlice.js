import { createSlice , createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"

export const fetchProductsByFilters = createAsyncThunk(
    "products/fetchByFilters",
    async({
        collection,
        size,
        color,
        gender,
        minPrice,
        maxPrice,
        sortBy,
        search,
        category,
        material,
        brand,
        page = 0,
        limit = 20
    }) =>
    {
        const query = new URLSearchParams();
        if(collection) query.append("collection",collection);
        if(size) query.append("size",size);
        if(color) query.append("color",color);
        if(gender) query.append("gender", gender);
        if(minPrice) query.append("minPrice", minPrice);
        if(maxPrice) query.append("maxPrice", maxPrice);
        if(sortBy) query.append("sortBy", sortBy);
        if(search) query.append("search", search);
        if(category) query.append("category", category);
        if(material) query.append("material", material);
        if(brand) query.append("brand", brand);
        
        query.append("page", String(page));
        query.append("limit", String(limit));

        const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/products?${query.toString()}`);
        
        return response.data;

    }
)

export const fetchProductDetails = createAsyncThunk(
    "products/fetchProductDetails",
    async (id) => {
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`);
        return response.data;
    }
)

export const updateProduct = createAsyncThunk(
    "products/updateProduct",
    async ({ id, productData }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("userToken");

            const response = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`,
                productData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Failed to update product"
            );
        }
    }
);

export const fetchSimilarProducts = createAsyncThunk(
    "products/fetchSimilarProducts",
    async ({ id }) => {
        const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/products/similar/${id}`
        );
        return response.data;
    }
);

const productsSlice = createSlice({
    name: "products",
    initialState:{
        products:[],
        selectedProduct: null,
        similarProducts: [],
        loading: false,
        loadingMore: false,
        error: null,
        currentPage: 0,
        totalPages: 0,
        totalElements: 0,
        hasNext: false,
        filters: {
            category : "",
            size : "",
            color : "",
            gender : "",
            brand : "",
            minPrice : "",
            maxPrice : "",
            sortBy : "",
            search : "",
            material : "",
            collection : "",
        }
    },
    reducers : {
         setFilters : (state,action) => {
            state.filters = { ...state.filters, ...action.payload };
         },
         clearFilters : (state) => {
            state.filters = {
                category : "",
                size : "",
                color : "",
                gender : "",
                brand : "",
                minPrice : "",
                maxPrice : "",
                sortBy : "",
                search : "",
                material : "",
                collection : "",
            };
        }
    },

    extraReducers : (builder) => {
        builder             
        .addCase(fetchProductsByFilters.pending, (state, action) => {
            const page = action.meta.arg?.page ?? 0;

            if (page === 0) {
                state.loading = true;
            } else {
                state.loadingMore = true;
            }

            state.error = null;
        })
        .addCase(fetchProductsByFilters.fulfilled, (state, action) => {
            state.loading = false;
            state.loadingMore = false;

            const payload = action.payload;

            // Defensive: backend returns ProductPageResponseDto { products, currentPage, ... }
            // Guard against unexpected payload shapes so state.products is always an array.
            const products = Array.isArray(payload?.products) ? payload.products : [];
            const currentPage = payload?.currentPage ?? 0;
            const totalPages  = payload?.totalPages  ?? 1;
            const totalElements = payload?.totalElements ?? products.length;
            const hasNext     = payload?.hasNext     ?? false;

            if (currentPage === 0) {
                state.products = products;
            } else {
                state.products = [...state.products, ...products];
            }

            state.currentPage    = currentPage;
            state.totalPages     = totalPages;
            state.totalElements  = totalElements;
            state.hasNext        = hasNext;
        })
        .addCase(fetchProductsByFilters.rejected, (state, action) => {
            state.loading = false;
            state.loadingMore = false;
            state.error = action.error.message;
        })

        .addCase(fetchProductDetails.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchProductDetails.fulfilled, (state,action) => {
            state.loading = false;
            state.selectedProduct =  action.payload ;
        })
        .addCase(fetchProductDetails.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        })
        .addCase(fetchSimilarProducts.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchSimilarProducts.fulfilled, (state,action) => {
            state.loading = false;
            state.similarProducts = action.payload ;
        })
        .addCase(fetchSimilarProducts.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        })
        .addCase(updateProduct.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateProduct.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedProduct = action.payload;
        })
        .addCase(updateProduct.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || action.error.message;
        })
    }
})

export const { setFilters, clearFilters } = productsSlice.actions;
export default productsSlice.reducer;