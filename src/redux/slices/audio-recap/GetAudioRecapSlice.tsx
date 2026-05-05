import { ApiError, AudioRecapApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface AudioRecapDataState {
    loading: boolean;
    response?: AudioRecapApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: AudioRecapDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const AudioRecapDataSlice = createSlice({
    name: "AudioRecapData",
    initialState,
    reducers: {
        getAudioRecapDataRequest(state) {
            state.loading = true;
        },
        getAudioRecapDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getAudioRecapDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getAudioRecapDataRequest,
    getAudioRecapDataRequestSuccess,
    getAudioRecapDataRequestError,
} = AudioRecapDataSlice.actions;

export default AudioRecapDataSlice.reducer;
