import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateScenarioState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateScenarioState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateScenarioSlice = createSlice({
    name: "createScenarioRequest",
    initialState,
    reducers: {
        createScenarioRequest(state) {
            state.loading = true;
        },
        createScenarioRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createScenarioRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createScenarioStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createScenarioRequest,
    createScenarioRequestSuccess,
    createScenarioRequestError,
    createScenarioStateReset,
} = CreateScenarioSlice.actions;

export default CreateScenarioSlice.reducer;
