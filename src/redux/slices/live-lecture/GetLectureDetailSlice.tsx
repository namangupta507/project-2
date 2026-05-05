// src/redux/slices/live-lecture/GetLectureDetailSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface AudioFile {
    id: string;
    audio_file: string;
    created_at: string;
    updated_at: string;
}

interface LectureDetailData {
    id: string;
    study_library: string;
    study_library_name: string;
    user: string;
    user_email: string;
    title_name: string;
    note_type: string;
    note_type_display: string;
    skill_level_text: string;
    summarized_notes: string;
    audio_files: AudioFile[];
    created_at: string;
    updated_at: string;
}

interface GetLectureDetailSlice {
    loading: boolean;
    response?: {
        detail: string;
        code: string;
        data: LectureDetailData;
    };
    error?: ApiError;
}

const initialState: GetLectureDetailSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GetLectureDetailSlice = createSlice({
    name: "getLectureDetail",
    initialState,
    reducers: {
        getLectureDetailRequest(state) {
            state.loading = true;
        },
        getLectureDetailSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLectureDetailError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        getLectureDetailReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    getLectureDetailRequest,
    getLectureDetailSuccess,
    getLectureDetailError,
    getLectureDetailReset,
} = GetLectureDetailSlice.actions;

export default GetLectureDetailSlice.reducer;