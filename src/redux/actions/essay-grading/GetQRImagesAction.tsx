
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getQRImagesRequest, getQRImagesRequestError, getQRImagesRequestSuccess } from "../../slices/essay-grading/GetQRImagesSlice";

export const GetQRImagesApi = (data: any) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getQRImagesRequest());
        api.get(
            `${endpoints.getQRImages}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getQRImagesRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getQRImagesRequestError(_error));
            });
    } catch (error) { }
};
