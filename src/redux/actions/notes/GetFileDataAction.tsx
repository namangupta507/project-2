
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getFileDataRequest, getFileDataRequestError, getFileDataRequestSuccess } from "../../slices/notes/GetFileDataSlice";

export const GetFileDataApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getFileDataRequest());
        api.get(
            `${endpoints.getFileData}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getFileDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getFileDataRequestError(_error));
            });
    } catch (error) { }
};
