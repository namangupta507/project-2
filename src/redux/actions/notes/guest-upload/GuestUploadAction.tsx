// src/redux/actions/notes/guest-upload/GuestUploadAction.ts
import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../../store";
import { guestUploadError, guestUploadRequest, guestUploadSuccess } from "@/src/redux/slices/notes/guest-upload/GuestUploadSlice";

export const GuestUploadAPI = (formData: FormData) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(guestUploadRequest());

      const response = await api.post(endpoints.guestUpload, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      dispatch(guestUploadSuccess(response?.data));
      return response.data;
    } catch (error: any) {
      const _error = {
        data: error?.response?.data?.message || error?.response?.data?.detail || "Guest upload failed",
        status: error?.response?.status || error?.status,
      };
      dispatch(guestUploadError(_error));
      throw _error;
    }
  };
};