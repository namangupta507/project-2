import { ApiError, DeleteAudioRecapFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteAudioRecapFolderState {
    loading: boolean;
    response?: DeleteAudioRecapFolderResponse;
    error?: ApiError;
}

const initialState: DeleteAudioRecapFolderState = {
    loading: false,
    response: undefined,
    error: undefined,
};


export const DeleteAudioRecapFolderSlice = createSlice({
    name: "deleteAudioRecapFolder",
    initialState,
    reducers: {
        deleteAudioRecapFolderRequest(state) {
            state.loading = true;
        },
        deleteAudioRecapFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteAudioRecapFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteAudioRecapFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteAudioRecapFolderRequest,
    deleteAudioRecapFolderRequestSuccess,
    deleteAudioRecapFolderRequestError,
    deleteAudioRecapFolderStateReset,
} = DeleteAudioRecapFolderSlice.actions;

export default DeleteAudioRecapFolderSlice.reducer;
