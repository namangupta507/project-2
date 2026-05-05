import { ApiError, UpdateAudioRecapFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface updateAudioRecapFolderState {
    loading: boolean;
    response?: UpdateAudioRecapFolderResponse;
    error?: ApiError;
}

const initialState: updateAudioRecapFolderState = {
    loading: false,
    response: undefined,
    error: undefined,
};


export const UpdateAudioRecapFolderSlice = createSlice({
    name: "updateAudioRecapFolder",
    initialState,
    reducers: {
        updateAudioRecapFolderRequest(state) {
            state.loading = true;
        },
        updateAudioRecapFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        updateAudioRecapFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        updateAudioRecapFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    updateAudioRecapFolderRequest,
    updateAudioRecapFolderRequestSuccess,
    updateAudioRecapFolderRequestError,
    updateAudioRecapFolderStateReset,
} = UpdateAudioRecapFolderSlice.actions;

export default UpdateAudioRecapFolderSlice.reducer;
