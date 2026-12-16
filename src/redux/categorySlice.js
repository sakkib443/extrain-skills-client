import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Lists are kept for 5 minutes, so moving between pages doesn't download them again
const FRESH_MS = 5 * 60 * 1000;
const isStale = (slice) => !slice || (!slice.loading && slice.status !== "loading" && !(slice.fetchedAt > Date.now() - FRESH_MS));

// Async fetch from backend API
export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async () => {
    const response = await fetch(`${API_URL}/api/categories`, { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch categories");
    const result = await response.json();
    // API returns {success: true, data: [...]} so extract data array
    return result.data || result;
  },
  { condition: (_, { getState }) => isStale(getState().categories) }
);

const categorySlice = createSlice({
  name: "categories",
  initialState: {
    items: [],
    selectedCategories: [],
    status: "idle",
    error: null,
  },
  reducers: {
    setSelectedCategories: (state, action) => {
      state.selectedCategories = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => { state.status = "loading"; })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.fetchedAt = Date.now();
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { setSelectedCategories } = categorySlice.actions;
export default categorySlice.reducer;
