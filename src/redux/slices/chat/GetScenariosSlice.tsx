import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ScenariosListState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ScenariosListState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ScenariosListSlice = createSlice({
    name: "ScenariosList",
    initialState,
    reducers: {
        getScenariosListRequest(state) {
            state.loading = true;
        },
        getScenariosListRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getScenariosListRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getScenariosListRequest,
    getScenariosListRequestSuccess,
    getScenariosListRequestError,
} = ScenariosListSlice.actions;

export default ScenariosListSlice.reducer;
