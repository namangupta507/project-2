
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getTestAndQuizesResultRequest, getTestAndQuizesResultRequestError, getTestAndQuizesResultRequestSuccess } from "../../slices/test-and-quizes/GetTestAndQuizesResultSlice";

export const GetTestAndQuizesResultApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getTestAndQuizesResultRequest());
        api.get(
            `${endpoints.getTestAndQuizesResult}${id}/`,
        )
            .then((resp) => {
                return dispatch(getTestAndQuizesResultRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getTestAndQuizesResultRequestError(_error));
            });
    } catch (error) { }
};
