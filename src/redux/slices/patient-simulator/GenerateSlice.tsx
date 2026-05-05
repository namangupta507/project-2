import { ApiError, GeneratePatientSimulatorResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface GeneratePatientSimulatorState {
    loading: boolean;
    response?: GeneratePatientSimulatorResponse;
    error?: ApiError;
}

const initialState: GeneratePatientSimulatorState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GenerateSlice = createSlice({
    name: "generate",
    initialState,
    reducers: {
        generateRequest(state) {
            state.loading = true;
        },
        generateRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        generateRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        generateStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    generateRequest,
    generateRequestSuccess,
    generateRequestError,
    generateStateReset,
} = GenerateSlice.actions;

export default GenerateSlice.reducer;
