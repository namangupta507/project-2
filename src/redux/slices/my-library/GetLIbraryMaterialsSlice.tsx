import { ApiError, ApiResponse, LibraryMaterialsResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface LibraryMaterialsState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: LibraryMaterialsState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const LibraryMaterialsSlice = createSlice({
    name: "libraryMaterialsRequest",
    initialState,
    reducers: {
        getLibraryMaterialsRequest(state) {
            state.loading = true;
        },
        getLibraryMaterialsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLibraryMaterialsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getLibraryMaterialsRequest,
    getLibraryMaterialsRequestSuccess,
    getLibraryMaterialsRequestError,
} = LibraryMaterialsSlice.actions;

export default LibraryMaterialsSlice.reducer;
