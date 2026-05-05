
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getFlashCardDetailRequest, getFlashCardDetailRequestError, getFlashCardDetailRequestSuccess } from "../../slices/flash-card/GetFlashCardDetailSlice";

export const GetFlashCardDetailApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getFlashCardDetailRequest());
        api.get(
            `${endpoints.getFlashCardDetail}?id=${id}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getFlashCardDetailRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getFlashCardDetailRequestError(_error));
            });
    } catch (error) { }
};
