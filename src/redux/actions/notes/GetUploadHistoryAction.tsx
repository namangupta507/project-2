
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getUploadHistoryRequest, getUploadHistoryRequestError, getUploadHistoryRequestSuccess } from "../../slices/notes/GetUploadHistorySlice";

export const GetUploadHistoryDataApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getUploadHistoryRequest());
        api.get(
            `${endpoints.getUploadHistory}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getUploadHistoryRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getUploadHistoryRequestError(_error));
            });
    } catch (error) { }
};
