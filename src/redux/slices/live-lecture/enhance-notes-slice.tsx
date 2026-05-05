// src/redux/slices/live-lecture/enhance-notes-slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface EnhanceNotesState {
  loading: boolean;
  response?: {
    detail: string;
    code: string;
    embedding_created?: boolean;
    embedding_id?: string;
    recorded_lecture_embedding_id?: string;
    enhanced_notes: {
      title: string;
      text: string;
      note_type: string;
      skill_level: string;
    };
    note_type: string;
    skill_level: string;
  };
  error?: ApiError;
  selectedNoteType: "summarized" | "in_depth" | "comprehensive";
  skillLevel: string;
  recordedLectureEmbeddingId: string; // Add this
}

const initialState: EnhanceNotesState = {
  loading: false,
  response: undefined,
  error: undefined,
  selectedNoteType: "summarized",
  skillLevel: "",
  recordedLectureEmbeddingId: "", // Initialize empty
};

export const EnhanceNotesSlice = createSlice({
  name: "enhanceNotes",
  initialState,
  reducers: {
    enhanceNotesRequest: (state) => {
      state.loading = true;
    },
    enhanceNotesSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.response = action.payload;
      state.error = undefined;
      // Store the recorded_lecture_embedding_id from response
      if (action.payload?.recorded_lecture_embedding_id) {
        state.recordedLectureEmbeddingId = action.payload.recorded_lecture_embedding_id;
      }
    },
    enhanceNotesError: (state, action: PayloadAction<ApiError>) => {
      state.loading = false;
      state.error = action.payload;
      state.response = undefined;
    },
    setSelectedNoteType: (state, action: PayloadAction<"summarized" | "in_depth" | "comprehensive">) => {
      state.selectedNoteType = action.payload;
    },
    setSkillLevel: (state, action: PayloadAction<string>) => {
      state.skillLevel = action.payload;
    },
    setRecordedLectureEmbeddingId: (state, action: PayloadAction<string>) => {
      state.recordedLectureEmbeddingId = action.payload;
    },
    enhanceNotesReset: (state) => {
      state.loading = false;
      state.error = undefined;
      state.response = undefined;
      state.selectedNoteType = "summarized";
      state.skillLevel = "";
      state.recordedLectureEmbeddingId = ""; // Reset
    },
  },
});

export const {
  enhanceNotesRequest,
  enhanceNotesSuccess,
  enhanceNotesError,
  setSelectedNoteType,
  setSkillLevel,
  setRecordedLectureEmbeddingId,
  enhanceNotesReset,
} = EnhanceNotesSlice.actions;

export default EnhanceNotesSlice.reducer;