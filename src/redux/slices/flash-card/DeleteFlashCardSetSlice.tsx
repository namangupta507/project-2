import { ApiError, ApiResponse, DeleteAudioRecapFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteFlashCardSetState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteFlashCardSetState = {
    loading: false,
    response: undefined,
    error: undefined,
};


export const DeleteFlashCardSetSlice = createSlice({
    name: "deleteFlashCardSet",
    initialState,
    reducers: {
        deleteFlashCardSetRequest(state) {
            state.loading = true;
        },
        deleteFlashCardSetRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteFlashCardSetRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteFlashCardSetStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteFlashCardSetRequest,
    deleteFlashCardSetRequestSuccess,
    deleteFlashCardSetRequestError,
    deleteFlashCardSetStateReset,
} = DeleteFlashCardSetSlice.actions;

export default DeleteFlashCardSetSlice.reducer;
