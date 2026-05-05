
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getEssayGradingDataRequest, getEssayGradingDataRequestError, getEssayGradingDataRequestSuccess } from "../../slices/essay-grading/GetEssayGradingSlice";

export const GetEssayGradingDataApi = (search?: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getEssayGradingDataRequest());
        api.get(
            `${endpoints.getEssayGrading}`, {
            params: {
                q: search
            }
        }
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getEssayGradingDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getEssayGradingDataRequestError(_error));
            });
    } catch (error) { }
};
