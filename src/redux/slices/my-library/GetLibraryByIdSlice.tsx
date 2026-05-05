import { ApiError, GetLibraryByIdResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface LibraryByIdState {
    loading: boolean;
    response?: GetLibraryByIdResponse;
    error?: ApiError;
}

// Initial state
const initialState: LibraryByIdState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const LibraryByIdDataSlice = createSlice({
    name: "libraryById",
    initialState,
    reducers: {
        getLibraryByIdRequest(state) {
            state.loading = true;
        },
        getLibraryByIdRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLibraryByIdRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getLibraryByIdRequest,
    getLibraryByIdRequestSuccess,
    getLibraryByIdRequestError,
} = LibraryByIdDataSlice.actions;

export default LibraryByIdDataSlice.reducer;
