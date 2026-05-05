import { createSlice } from "@reduxjs/toolkit";

interface SessionStatusSlice {
    loading: boolean;
    response?: any;
    error?: any;
}

const initialState: SessionStatusSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GetSessionStatusSlice = createSlice({
    name: "sessionStatus",
    initialState,
    reducers: {
        sessionStatusRequest(state) {
            state.loading = true;
        },
        sessionStatusSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        sessionStatusError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        sessionStatusReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    sessionStatusRequest,
    sessionStatusSuccess,
    sessionStatusError,
    sessionStatusReset,
} = GetSessionStatusSlice.actions;

export default GetSessionStatusSlice.reducer;