import { ApiError, GenerateAudioRecapResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface GenerateAudioRecapSlice {
    loading: boolean;
    response?: GenerateAudioRecapResponse;
    error?: ApiError;
}

const initialState: GenerateAudioRecapSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GenerateAudioRecapSlice = createSlice({
    name: "generateAudioRecap",
    initialState,
    reducers: {
        generateAudioRecapRequest(state) {
            state.loading = true;
        },
        generateAudioRecapRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        generateAudioRecapRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        generateAudioRecapStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    generateAudioRecapRequest,
    generateAudioRecapRequestSuccess,
    generateAudioRecapRequestError,
    generateAudioRecapStateReset,
} = GenerateAudioRecapSlice.actions;

export default GenerateAudioRecapSlice.reducer;
