// src/redux/actions/live-lecture/update-lecture-action.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import {
  updateLectureRequest,
  updateLectureSuccess,
  updateLectureError,
} from "../../slices/live-lecture/update-lecture-slice";

interface UpdateLecturePayload {
  title_name: string;
  note_type: string;
  skill_level_text: string;
  summarized_notes: string;
  self_written_notes: string;
  recorded_lecture_embedding_id?: string;
  // Optional: if adding new audio files
  audio_files?: File[];
  audio_transcripts?: string[];
  audio_durations?: number[];
}

export const UpdateLectureApi = (lectureId: string, data: UpdateLecturePayload) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(updateLectureRequest());
      
      const formData = new FormData();
      formData.append("title_name", data.title_name);
      formData.append("note_type", data.note_type);
      formData.append("skill_level_text", data.skill_level_text);
      formData.append("summarized_notes", data.summarized_notes);
      formData.append("self_written_notes", data.self_written_notes);
      
      if (data.recorded_lecture_embedding_id) {
        formData.append("recorded_lecture_embedding_id", data.recorded_lecture_embedding_id);
      }
      
      // Append new audio files if any
      if (data.audio_files && data.audio_files.length > 0) {
        data.audio_files.forEach((file) => {
          formData.append("audio_files", file);
        });
        
        data.audio_transcripts?.forEach((transcript) => {
          formData.append("audio_transcripts", transcript);
        });
        
        data.audio_durations?.forEach((duration) => {
          formData.append("audio_durations", duration.toString());
        });
      }

      const response = await api.put(`${endpoints.recordLecture}${lectureId}/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      dispatch(updateLectureSuccess(response?.data));
      return response.data;
    } catch (error: any) {
      const _error = {
        data: error?.response?.data?.message || error?.response?.data?.detail,
        status: error?.response?.status || error?.status,
      };
      dispatch(updateLectureError(_error));
      throw _error;
    }
  };
};