import { ApiError, DeleteAudioRecapResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteAudioRecapState {
    loading: boolean;
    response?: DeleteAudioRecapResponse;
    error?: ApiError;
}

const initialState: DeleteAudioRecapState = {
    loading: false,
    response: undefined,
    error: undefined,
};


export const DeleteAudioRecapSlice = createSlice({
    name: "deleteAudioRecap",
    initialState,
    reducers: {
        deleteAudioRecapRequest(state) {
            state.loading = true;
        },
        deleteAudioRecapRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteAudioRecapRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteAudioRecapStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteAudioRecapRequest,
    deleteAudioRecapRequestSuccess,
    deleteAudioRecapRequestError,
    deleteAudioRecapStateReset,
} = DeleteAudioRecapSlice.actions;

export default DeleteAudioRecapSlice.reducer;
