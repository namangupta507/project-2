import { ApiError, CreateSessionResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateSessionSlice {
    loading: boolean;
    response?: CreateSessionResponse;
    error?: ApiError;
}

const initialState: CreateSessionSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateSessionSlice = createSlice({
    name: "createSession",
    initialState,
    reducers: {
        createSessionRequest(state) {
            state.loading = true;
        },
        createSessionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createSessionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createSessionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createSessionRequest,
    createSessionRequestSuccess,
    createSessionRequestError,
    createSessionStateReset,
} = CreateSessionSlice.actions;

export default CreateSessionSlice.reducer;
