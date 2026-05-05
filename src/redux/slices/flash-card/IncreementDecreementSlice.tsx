import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface IncreementDecreementState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: IncreementDecreementState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const IncreementDecreementSlice = createSlice({
    name: "increementDecreement",
    initialState,
    reducers: {
        increementDecreementRequest(state) {
            state.loading = true;
        },
        increementDecreementRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        increementDecreementRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        increementDecreementStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    increementDecreementRequest,
    increementDecreementRequestSuccess,
    increementDecreementRequestError,
    increementDecreementStateReset,
} = IncreementDecreementSlice.actions;

export default IncreementDecreementSlice.reducer;
