import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Lists are kept for 5 minutes, so moving between pages doesn't download them again
const FRESH_MS = 5 * 60 * 1000;
const isStale = (slice) => !slice || (!slice.loading && slice.status !== "loading" && !(slice.fetchedAt > Date.now() - FRESH_MS));

// Async fetch from backend API
export const fetchMentorsData = createAsyncThunk(
    "mentors/fetchMentorsData",
    async () => {
        const response = await fetch(`${API_URL}/api/mentors`, { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to fetch mentors");
        const result = await response.json();
        // API returns {success: true, data: [...]}
        return result.data || result;
    },
    { condition: (_, { getState }) => isStale(getState().mentors) }
);

const mentorSlice = createSlice({
    name: "mentors",
    initialState: {
        mentors: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchMentorsData.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMentorsData.fulfilled, (state, action) => {
                state.loading = false;
                state.mentors = action.payload;
                state.fetchedAt = Date.now();
            })
            .addCase(fetchMentorsData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    },
});

export default mentorSlice.reducer;
