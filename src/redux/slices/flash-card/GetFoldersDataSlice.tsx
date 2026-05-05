import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FlashCardFoldersState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: FlashCardFoldersState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FlashCardFoldersSlice = createSlice({
    name: "FlashCardFolders",
    initialState,
    reducers: {
        getFlashCardFoldersRequest(state) {
            state.loading = true;
        },
        getFlashCardFoldersRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFlashCardFoldersRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFlashCardFoldersRequest,
    getFlashCardFoldersRequestSuccess,
    getFlashCardFoldersRequestError,
} = FlashCardFoldersSlice.actions;

export default FlashCardFoldersSlice.reducer;
