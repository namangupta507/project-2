import { ApiError, MyLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface MyLibraryState {
    loading: boolean;
    response?: MyLibraryResponse;
    error?: ApiError;
}

// Initial state
const initialState: MyLibraryState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const LibraryDataSlice = createSlice({
    name: "libraryDataRequest",
    initialState,
    reducers: {
        getLibraryDataRequest(state) {
            state.loading = true;
        },
        getLibraryDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLibraryDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getLibraryDataRequest,
    getLibraryDataRequestSuccess,
    getLibraryDataRequestError,
} = LibraryDataSlice.actions;

export default LibraryDataSlice.reducer;
