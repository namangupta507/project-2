import { ApiError, GeneratePatientSimulatorResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CompleteSessionState {
    loading: boolean;
    response?: { detail: string };
    error?: ApiError;
}

const initialState: CompleteSessionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CompleteSessionSlice = createSlice({
    name: "completeSession",
    initialState,
    reducers: {
        completeSessionRequest(state) {
            state.loading = true;
        },
        completeSessionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        completeSessionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        completeSessionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    completeSessionRequest,
    completeSessionRequestSuccess,
    completeSessionRequestError,
    completeSessionStateReset,
} = CompleteSessionSlice.actions;

export default CompleteSessionSlice.reducer;
