import { ApiError, AudioRecapData, GenerateAudioRecapResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface AudioRecapDetailState {
    loading: boolean;
    response?: GenerateAudioRecapResponse;
    error?: ApiError;
}

// Initial state
const initialState: AudioRecapDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const AudioRecapDetailSlice = createSlice({
    name: "AudioRecapDetail",
    initialState,
    reducers: {
        getAudioRecapDetailRequest(state) {
            state.loading = true;
        },
        getAudioRecapDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getAudioRecapDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getAudioRecapDetailRequest,
    getAudioRecapDetailRequestSuccess,
    getAudioRecapDetailRequestError,
} = AudioRecapDetailSlice.actions;

export default AudioRecapDetailSlice.reducer;
