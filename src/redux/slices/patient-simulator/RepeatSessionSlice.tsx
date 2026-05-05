import { ApiError, GeneratePatientSimulatorResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface RepeatSessionState {
    loading: boolean;
    response?: { detail: string };
    error?: ApiError;
}

const initialState: RepeatSessionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const RepeatSessionSlice = createSlice({
    name: "repeatSession",
    initialState,
    reducers: {
        repeatSessionRequest(state) {
            state.loading = true;
        },
        repeatSessionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        repeatSessionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        repeatSessionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    repeatSessionRequest,
    repeatSessionRequestSuccess,
    repeatSessionRequestError,
    repeatSessionStateReset,
} = RepeatSessionSlice.actions;

export default RepeatSessionSlice.reducer;
