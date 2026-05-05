import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ScenarioDetailState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ScenarioDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ScenarioDetailSlice = createSlice({
    name: "ScenariosDetail",
    initialState,
    reducers: {
        getScenariosDetailRequest(state) {
            state.loading = true;
        },
        getScenariosDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getScenariosDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getScenariosDetailRequest,
    getScenariosDetailRequestSuccess,
    getScenariosDetailRequestError,
} = ScenarioDetailSlice.actions;

export default ScenarioDetailSlice.reducer;
