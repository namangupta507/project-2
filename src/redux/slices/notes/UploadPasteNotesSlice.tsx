import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UploadPasteNotesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UploadPasteNotesState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UploadPasteNotesSlice = createSlice({
    name: "uploadPasteNotes",
    initialState,
    reducers: {
        uploadPasteNotesRequest(state) {
            state.loading = true;
        },
        uploadPasteNotesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        uploadPasteNotesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        uploadPasteNotesStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    uploadPasteNotesRequest,
    uploadPasteNotesRequestSuccess,
    uploadPasteNotesRequestError,
    uploadPasteNotesStateReset,
} = UploadPasteNotesSlice.actions;

export default UploadPasteNotesSlice.reducer;
