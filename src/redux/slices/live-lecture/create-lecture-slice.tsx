// src/redux/slices/live-lecture/create-lecture-slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AudioSegment {
  id: string;
  blob: Blob;
  url: string;
  duration: number;
  transcript: string;
  isRecording?: boolean;
}

interface CreateLectureState {
  lectureTitle: string;
  audioSegments: AudioSegment[];
  selfWrittenNotes: string;
  enhancedNotes: string;
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  currentSegmentId: string | null;
}

const initialState: CreateLectureState = {
  lectureTitle: "",
  audioSegments: [],
  selfWrittenNotes: "",
  enhancedNotes: "",
  isRecording: false,
  isPaused: false,
  recordingTime: 0,
  currentSegmentId: null,
};

export const CreateLectureSlice = createSlice({
  name: "createLecture",
  initialState,
  reducers: {
    setLectureTitle: (state, action: PayloadAction<string>) => {
      state.lectureTitle = action.payload;
    },
    startRecording: (state) => {
      state.isRecording = true;
      state.isPaused = false;
      state.currentSegmentId = Date.now().toString();
    },
    pauseRecording: (state) => {
      state.isPaused = true;
    },
    resumeRecording: (state) => {
      state.isPaused = false;
    },
    stopRecording: (state) => {
      state.isRecording = false;
      state.isPaused = false;
      state.recordingTime = 0;
    },
    addAudioSegment: (state, action: PayloadAction<AudioSegment>) => {
      state.audioSegments.push(action.payload);
    },
    updateSegmentTranscript: (state, action: PayloadAction<{ id: string; transcript: string }>) => {
      const segment = state.audioSegments.find(s => s.id === action.payload.id);
      if (segment) {
        segment.transcript = action.payload.transcript;
      }
    },
    setRecordingTime: (state, action: PayloadAction<number>) => {
      state.recordingTime = action.payload;
    },
    setSelfWrittenNotes: (state, action: PayloadAction<string>) => {
      state.selfWrittenNotes = action.payload;
    },
    setEnhancedNotes: (state, action: PayloadAction<string>) => {
      state.enhancedNotes = action.payload;
    },
    resetCreateLecture: (state) => {
      Object.assign(state, initialState);
      // Cleanup URLs
      state.audioSegments.forEach(segment => {
        URL.revokeObjectURL(segment.url);
      });
    },
  },
});

export const {
  setLectureTitle,
  startRecording,
  pauseRecording,
  resumeRecording,
  stopRecording,
  addAudioSegment,
  updateSegmentTranscript,
  setRecordingTime,
  setSelfWrittenNotes,
  setEnhancedNotes,
  resetCreateLecture,
} = CreateLectureSlice.actions;

export default CreateLectureSlice.reducer;