import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { uploadPasteNotesRequest, uploadPasteNotesRequestError, uploadPasteNotesRequestSuccess } from "../../slices/notes/UploadPasteNotesSlice";

export const UploadPastNotesAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(uploadPasteNotesRequest());
            const response = await api.post(
                endpoints.uploadPasteNotes,
                data,
            );
            return dispatch(uploadPasteNotesRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(uploadPasteNotesRequestError(_error));
        }
    };
};
