// src/redux/actions/live-lecture/enhance-notes-action.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import {
  enhanceNotesRequest,
  enhanceNotesSuccess,
  enhanceNotesError,
} from "../../slices/live-lecture/enhance-notes-slice";

interface EnhanceNotesPayload {
  transcript_text: string;
  note_type: "summarized" | "in_depth" | "comprehensive";
  skill_level_text: string;
}

export const EnhanceNotesApi = (data: EnhanceNotesPayload) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(enhanceNotesRequest());
      
      const response = await api.post(endpoints.enhanceNotes, data);
      
      dispatch(enhanceNotesSuccess(response?.data));
      return response.data;
    } catch (error: any) {
      const _error = {
        data: error?.response?.data?.message || error?.response?.data?.detail,
        status: error?.response?.status || error?.status,
      };
      dispatch(enhanceNotesError(_error));
      throw _error;
    }
  };
};