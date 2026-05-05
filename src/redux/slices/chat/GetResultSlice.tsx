import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ScenarioResultState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ScenarioResultState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ScenarioResultSlice = createSlice({
    name: "ScenarioResult",
    initialState,
    reducers: {
        getScenarioResultRequest(state) {
            state.loading = true;
        },
        getScenarioResultRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getScenarioResultRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getScenarioResultRequest,
    getScenarioResultRequestSuccess,
    getScenarioResultRequestError,
} = ScenarioResultSlice.actions;

export default ScenarioResultSlice.reducer;
