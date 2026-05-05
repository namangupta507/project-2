import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { uploadYoutubeVideoRequest, uploadYoutubeVideoRequestError, uploadYoutubeVideoRequestSuccess } from "../../slices/notes/UploadYoutubeVideoSlice";

export const UploadYoutubeVideoAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(uploadYoutubeVideoRequest());
            const response = await api.post(
                endpoints.uploadYoutubeVideo,
                data,
            );
            return dispatch(uploadYoutubeVideoRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(uploadYoutubeVideoRequestError(_error));
        }
    };
};
