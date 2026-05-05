import { ApiError, CategoriesAndLevelsResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface CategoriesAndLevelsState {
    loading: boolean;
    response?: CategoriesAndLevelsResponse;
    error?: ApiError;
}

// Initial state
const initialState: CategoriesAndLevelsState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const CategoriesAndLevelsDataSlice = createSlice({
    name: "CategoriesAndLevels",
    initialState,
    reducers: {
        getCategoriesAndLevelsRequest(state) {
            state.loading = true;
        },
        getCategoriesAndLevelsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getCategoriesAndLevelsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getCategoriesAndLevelsRequest,
    getCategoriesAndLevelsRequestSuccess,
    getCategoriesAndLevelsRequestError,
} = CategoriesAndLevelsDataSlice.actions;

export default CategoriesAndLevelsDataSlice.reducer;
