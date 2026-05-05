import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface AddFlashCardState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: AddFlashCardState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const AddFlashCardSlice = createSlice({
    name: "addFlashCard",
    initialState,
    reducers: {
        addFlashCardRequest(state) {
            state.loading = true;
        },
        addFlashCardRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        addFlashCardRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        addFlashCardStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    addFlashCardRequest,
    addFlashCardRequestSuccess,
    addFlashCardRequestError,
    addFlashCardStateReset,
} = AddFlashCardSlice.actions;

export default AddFlashCardSlice.reducer;
