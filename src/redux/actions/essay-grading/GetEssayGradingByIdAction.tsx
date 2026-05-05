
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getEssayGradingDataByIdRequest, getEssayGradingDataByIdRequestError, getEssayGradingDataByIdRequestSuccess } from "../../slices/essay-grading/GetEssayGradingByIdSlice";

export const GetEssayGradingByIdApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getEssayGradingDataByIdRequest());
        api.get(
            `${endpoints.getEssayGradingById}${id}/`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getEssayGradingDataByIdRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getEssayGradingDataByIdRequestError(_error));
            });
    } catch (error) { }
};
