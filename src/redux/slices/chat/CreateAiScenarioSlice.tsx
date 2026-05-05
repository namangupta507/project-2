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

export const CreateAIScenarioSlice = createSlice({
    name: "createAIScenarioRequest",
    initialState,
    reducers: {
        createAIScenarioRequest(state) {
            state.loading = true;
        },
        createAIScenarioRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createAIScenarioRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createAIScenarioStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createAIScenarioRequest,
    createAIScenarioRequestSuccess,
    createAIScenarioRequestError,
    createAIScenarioStateReset,
} = CreateAIScenarioSlice.actions;

export default CreateAIScenarioSlice.reducer;
