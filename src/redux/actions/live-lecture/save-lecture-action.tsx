// src/redux/actions/live-lecture/save-lecture-action.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import {
  saveLectureRequest,
  saveLectureSuccess,
  saveLectureError,
} from "../../slices/live-lecture/save-lecture-slice";

interface SaveLecturePayload {
  title_name: string;
  study_library: string;
  note_type: string;
  skill_level_text: string;
  summarized_notes: string;
  self_written_notes: string;
  audio_files: File[];
  audio_transcripts: string[];
  audio_durations: number[];
  recorded_lecture_embedding_id?: string; // Add this optional field
}

export const SaveLectureApi = (data: SaveLecturePayload) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(saveLectureRequest());

      const formData = new FormData();
      formData.append("title_name", data.title_name);
      formData.append("study_library", data.study_library);
      formData.append("note_type", data.note_type);
      formData.append("skill_level_text", data.skill_level_text);
      formData.append("summarized_notes", data.summarized_notes);
      formData.append("self_written_notes", data.self_written_notes);

      // Append recorded_lecture_embedding_id if it exists
      if (data.recorded_lecture_embedding_id) {
        formData.append("recorded_lecture_embedding_id", data.recorded_lecture_embedding_id);
      }

      // Append arrays
      data.audio_files.forEach((file) => {
        formData.append("audio_files", file);
      });

      data.audio_transcripts.forEach((transcript) => {
        formData.append("audio_transcripts", transcript);
      });

      data.audio_durations.forEach((duration) => {
        formData.append("audio_durations", duration.toString());
      });


      const response = await api.post(endpoints.saveLecture, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      dispatch(saveLectureSuccess(response?.data));
      return response.data;
    } catch (error: any) {
      const _error = {
        data: error?.response?.data?.message || error?.response?.data?.detail,
        status: error?.response?.status || error?.status,
      };
      dispatch(saveLectureError(_error));
      throw _error;
    }
  };
};