// src/redux/slices/live-lecture/GetLiveLecturesSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface LiveLecture {
    id: string;
    title_name: string;
    user_email: string;
    study_library_name: string;
    note_type_display: string;
    audio_files_count: number;
    created_at: string;
}

interface GetLiveLecturesSlice {
    loading: boolean;
    response?: {
        detail: string;
        code: string;
        count: number;
        results: LiveLecture[];
    };
    error?: ApiError;
}

const initialState: GetLiveLecturesSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GetLiveLecturesSlice = createSlice({
    name: "getLiveLectures",
    initialState,
    reducers: {
        getLiveLecturesRequest(state) {
            state.loading = true;
        },
        getLiveLecturesSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLiveLecturesError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        getLiveLecturesReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    getLiveLecturesRequest,
    getLiveLecturesSuccess,
    getLiveLecturesError,
    getLiveLecturesReset,
} = GetLiveLecturesSlice.actions;

export default GetLiveLecturesSlice.reducer;